"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalLaunchHelpAction = exports.sharedWhenClause = exports.switchTerminalShowTabsTitle = void 0;
exports.getCwdForSplit = getCwdForSplit;
exports.registerTerminalAction = registerTerminalAction;
exports.registerContextualInstanceAction = registerContextualInstanceAction;
exports.registerActiveInstanceAction = registerActiveInstanceAction;
exports.registerActiveXtermAction = registerActiveXtermAction;
exports.registerTerminalActions = registerTerminalActions;
exports.validateTerminalName = validateTerminalName;
exports.refreshTerminalActions = refreshTerminalActions;
exports.shrinkWorkspaceFolderCwdPairs = shrinkWorkspaceFolderCwdPairs;
const dom_js_1 = require("../../../../base/browser/dom.js");
const actions_js_1 = require("../../../../base/common/actions.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const network_js_1 = require("../../../../base/common/network.js");
const path_js_1 = require("../../../../base/common/path.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const codeEditorService_js_1 = require("../../../../editor/browser/services/codeEditorService.js");
const language_js_1 = require("../../../../editor/common/languages/language.js");
const model_js_1 = require("../../../../editor/common/model.js");
const getIconClasses_js_1 = require("../../../../editor/common/services/getIconClasses.js");
const model_js_2 = require("../../../../editor/common/services/model.js");
const nls_js_1 = require("../../../../nls.js");
const accessibleView_js_1 = require("../../../../platform/accessibility/browser/accessibleView.js");
const accessibility_js_1 = require("../../../../platform/accessibility/common/accessibility.js");
const actions_js_2 = require("../../../../platform/actions/common/actions.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const label_js_1 = require("../../../../platform/label/common/label.js");
const listService_js_1 = require("../../../../platform/list/browser/listService.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const capabilities_js_1 = require("../../../../platform/terminal/common/capabilities/capabilities.js");
const terminal_js_1 = require("../../../../platform/terminal/common/terminal.js");
const terminalProfiles_js_1 = require("../../../../platform/terminal/common/terminalProfiles.js");
const themeService_js_1 = require("../../../../platform/theme/common/themeService.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const workspaceCommands_js_1 = require("../../../browser/actions/workspaceCommands.js");
const editorCommands_js_1 = require("../../../browser/parts/editor/editorCommands.js");
const configurationResolver_js_1 = require("../../../services/configurationResolver/common/configurationResolver.js");
const configurationResolverExpression_js_1 = require("../../../services/configurationResolver/common/configurationResolverExpression.js");
const editorGroupColumn_js_1 = require("../../../services/editor/common/editorGroupColumn.js");
const editorGroupsService_js_1 = require("../../../services/editor/common/editorGroupsService.js");
const editorService_js_1 = require("../../../services/editor/common/editorService.js");
const environmentService_js_1 = require("../../../services/environment/common/environmentService.js");
const preferences_js_1 = require("../../../services/preferences/common/preferences.js");
const remoteAgentService_js_1 = require("../../../services/remote/common/remoteAgentService.js");
const accessibilityConfiguration_js_1 = require("../../accessibility/browser/accessibilityConfiguration.js");
const terminal_js_2 = require("../common/terminal.js");
const terminalContextKey_js_1 = require("../common/terminalContextKey.js");
const terminalStrings_js_1 = require("../common/terminalStrings.js");
const terminal_js_3 = require("./terminal.js");
const window_js_1 = require("../../../../base/browser/window.js");
const terminalContextMenu_js_1 = require("./terminalContextMenu.js");
const terminalIcon_js_1 = require("./terminalIcon.js");
const terminalIcons_js_1 = require("./terminalIcons.js");
const terminalTabsList_js_1 = require("./terminalTabsList.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const selectBox_js_1 = require("../../../../base/browser/ui/selectBox/selectBox.js");
exports.switchTerminalShowTabsTitle = (0, nls_js_1.localize)('showTerminalTabs', "Show Tabs");
const category = terminalStrings_js_1.terminalStrings.actionCategory;
// Some terminal context keys get complicated. Since normalizing and/or context keys can be
// expensive this is done once per context key and shared.
exports.sharedWhenClause = (() => {
    const terminalAvailable = contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.terminalHasBeenCreated);
    return {
        terminalAvailable,
        terminalAvailable_and_opened: contextkey_js_1.ContextKeyExpr.and(terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        terminalAvailable_and_editorActive: contextkey_js_1.ContextKeyExpr.and(terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.terminalEditorActive),
        terminalAvailable_and_singularSelection: contextkey_js_1.ContextKeyExpr.and(terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.tabsSingularSelection),
        focusInAny_and_normalBuffer: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focusInAny, terminalContextKey_js_1.TerminalContextKeys.altBufferActive.negate())
    };
})();
async function getCwdForSplit(instance, folders, commandService, configService) {
    switch (configService.config.splitCwd) {
        case 'workspaceRoot':
            if (folders !== undefined && commandService !== undefined) {
                if (folders.length === 1) {
                    return folders[0].uri;
                }
                else if (folders.length > 1) {
                    // Only choose a path when there's more than 1 folder
                    const options = {
                        placeHolder: (0, nls_js_1.localize)('workbench.action.terminal.newWorkspacePlaceholder', "Select current working directory for new terminal")
                    };
                    const workspace = await commandService.executeCommand(workspaceCommands_js_1.PICK_WORKSPACE_FOLDER_COMMAND_ID, [options]);
                    if (!workspace) {
                        // Don't split the instance if the workspace picker was canceled
                        return undefined;
                    }
                    return Promise.resolve(workspace.uri);
                }
            }
            return '';
        case 'initial':
            return instance.getInitialCwd();
        case 'inherited':
            return instance.getSpeculativeCwd();
    }
}
class TerminalLaunchHelpAction extends actions_js_1.Action {
    constructor(_openerService) {
        super('workbench.action.terminal.launchHelp', (0, nls_js_1.localize)('terminalLaunchHelp', "Open Help"));
        this._openerService = _openerService;
    }
    async run() {
        this._openerService.open('https://aka.ms/vscode-troubleshoot-terminal-launch');
    }
}
exports.TerminalLaunchHelpAction = TerminalLaunchHelpAction;
/**
 * A wrapper function around registerAction2 to help make registering terminal actions more concise.
 * The following default options are used if undefined:
 *
 * - `f1`: true
 * - `category`: Terminal
 * - `precondition`: TerminalContextKeys.processSupported
 */
function registerTerminalAction(options) {
    // Set defaults
    options.f1 = options.f1 ?? true;
    options.category = options.category ?? category;
    options.precondition = options.precondition ?? terminalContextKey_js_1.TerminalContextKeys.processSupported;
    // Remove run function from options so it's not passed through to registerAction2
    const runFunc = options.run;
    const strictOptions = options;
    delete strictOptions['run'];
    // Register
    return (0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
        constructor() {
            super(strictOptions);
        }
        run(accessor, args, args2) {
            return runFunc(getTerminalServices(accessor), accessor, args, args2);
        }
    });
}
function parseActionArgs(args) {
    if (Array.isArray(args)) {
        if (args.every(e => e instanceof terminalContextMenu_js_1.InstanceContext)) {
            return args;
        }
    }
    else if (args instanceof terminalContextMenu_js_1.InstanceContext) {
        return [args];
    }
    return undefined;
}
/**
 * A wrapper around {@link registerTerminalAction} that runs a callback for all currently selected
 * instances provided in the action context. This falls back to the active instance if there are no
 * contextual instances provided.
 */
function registerContextualInstanceAction(options) {
    const originalRun = options.run;
    return registerTerminalAction({
        ...options,
        run: async (c, accessor, focusedInstanceArgs, allInstanceArgs) => {
            let instances = getSelectedViewInstances2(accessor, allInstanceArgs);
            if (!instances) {
                const activeInstance = (options.activeInstanceType === 'view'
                    ? c.groupService
                    : options.activeInstanceType === 'editor' ?
                        c.editorService
                        : c.service).activeInstance;
                if (!activeInstance) {
                    return;
                }
                instances = [activeInstance];
            }
            const results = [];
            for (const instance of instances) {
                results.push(originalRun(instance, c, accessor, focusedInstanceArgs));
            }
            await Promise.all(results);
            if (options.runAfter) {
                options.runAfter(instances, c, accessor, focusedInstanceArgs);
            }
        }
    });
}
/**
 * A wrapper around {@link registerTerminalAction} that ensures an active instance exists and
 * provides it to the run function.
 */
function registerActiveInstanceAction(options) {
    const originalRun = options.run;
    return registerTerminalAction({
        ...options,
        run: (c, accessor, args) => {
            const activeInstance = c.service.activeInstance;
            if (activeInstance) {
                return originalRun(activeInstance, c, accessor, args);
            }
        }
    });
}
/**
 * A wrapper around {@link registerTerminalAction} that ensures an active terminal
 * exists and provides it to the run function.
 *
 * This includes detached xterm terminals that are not managed by an {@link ITerminalInstance}.
 */
function registerActiveXtermAction(options) {
    const originalRun = options.run;
    return registerTerminalAction({
        ...options,
        run: (c, accessor, args) => {
            const activeDetached = iterator_js_1.Iterable.find(c.service.detachedInstances, d => d.xterm.isFocused);
            if (activeDetached) {
                return originalRun(activeDetached.xterm, accessor, activeDetached, args);
            }
            const activeInstance = c.service.activeInstance;
            if (activeInstance?.xterm) {
                return originalRun(activeInstance.xterm, accessor, activeInstance, args);
            }
        }
    });
}
function getTerminalServices(accessor) {
    return {
        service: accessor.get(terminal_js_3.ITerminalService),
        configService: accessor.get(terminal_js_3.ITerminalConfigurationService),
        groupService: accessor.get(terminal_js_3.ITerminalGroupService),
        instanceService: accessor.get(terminal_js_3.ITerminalInstanceService),
        editorService: accessor.get(terminal_js_3.ITerminalEditorService),
        editingService: accessor.get(terminal_js_3.ITerminalEditingService),
        profileService: accessor.get(terminal_js_2.ITerminalProfileService),
        profileResolverService: accessor.get(terminal_js_2.ITerminalProfileResolverService)
    };
}
function registerTerminalActions() {
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.NewInActiveWorkspace,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.newInActiveWorkspace', 'Create New Terminal (In Active Workspace)'),
        run: async (c) => {
            if (c.service.isProcessSupportRegistered) {
                const instance = await c.service.createTerminal({ location: c.configService.defaultLocation });
                if (!instance) {
                    return;
                }
                c.service.setActiveInstance(instance);
                await focusActiveTerminal(instance, c);
            }
        }
    });
    // Register new with profile command
    refreshTerminalActions([]);
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.CreateTerminalEditor,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.createTerminalEditor', 'Create New Terminal in Editor Area'),
        run: async (c, _, args) => {
            function isCreateTerminalOptions(obj) {
                return (0, types_js_1.isObject)(obj) && 'location' in obj;
            }
            const options = isCreateTerminalOptions(args) ? args : { location: { viewColumn: editorService_js_1.ACTIVE_GROUP } };
            const instance = await c.service.createTerminal(options);
            await instance.focusWhenReady();
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.CreateTerminalEditorSameGroup,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.createTerminalEditor', 'Create New Terminal in Editor Area'),
        f1: false,
        run: async (c, accessor, args) => {
            // Force the editor into the same editor group if it's locked. This command is only ever
            // called when a terminal is the active editor
            const editorGroupsService = accessor.get(editorGroupsService_js_1.IEditorGroupsService);
            const instance = await c.service.createTerminal({
                location: {
                    viewColumn: (0, editorGroupColumn_js_1.editorGroupToColumn)(editorGroupsService, editorGroupsService.activeGroup),
                }
            });
            await instance.focusWhenReady();
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.CreateTerminalEditorSide,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.createTerminalEditorSide', 'Create New Terminal in Editor Area to the Side'),
        run: async (c) => {
            const instance = await c.service.createTerminal({
                location: { viewColumn: editorService_js_1.SIDE_GROUP }
            });
            await instance.focusWhenReady();
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.NewInNewWindow,
        title: terminalStrings_js_1.terminalStrings.newInNewWindow,
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Backquote,
            mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.Backquote },
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        run: async (c) => {
            const instance = await c.service.createTerminal({
                location: {
                    viewColumn: editorService_js_1.AUX_WINDOW_GROUP,
                    auxiliary: { compact: true },
                },
            });
            await instance.focusWhenReady();
        }
    });
    registerContextualInstanceAction({
        id: terminal_js_2.TerminalCommandId.MoveToEditor,
        title: terminalStrings_js_1.terminalStrings.moveToEditor,
        precondition: exports.sharedWhenClause.terminalAvailable_and_opened,
        activeInstanceType: 'view',
        run: (instance, c) => c.service.moveToEditor(instance),
        runAfter: (instances) => instances.at(-1)?.focus()
    });
    registerContextualInstanceAction({
        id: terminal_js_2.TerminalCommandId.MoveIntoNewWindow,
        title: terminalStrings_js_1.terminalStrings.moveIntoNewWindow,
        precondition: exports.sharedWhenClause.terminalAvailable_and_opened,
        run: (instance, c) => c.service.moveIntoNewEditor(instance),
        runAfter: (instances) => instances.at(-1)?.focus()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.MoveToTerminalPanel,
        title: terminalStrings_js_1.terminalStrings.moveToTerminalPanel,
        precondition: exports.sharedWhenClause.terminalAvailable_and_editorActive,
        run: (c, _, args) => {
            const source = toOptionalUri(args) ?? c.editorService.activeInstance;
            if (source) {
                c.service.moveToTerminalView(source);
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusPreviousPane,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.focusPreviousPane', 'Focus Previous Terminal in Terminal Group'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.LeftArrow,
            secondary: [keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.UpArrow],
            mac: {
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.LeftArrow,
                secondary: [keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow]
            },
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.splitTerminalActive),
            // Should win over send sequence commands https://github.com/microsoft/vscode/issues/259326
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c) => {
            c.groupService.activeGroup?.focusPreviousPane();
            await c.groupService.showPanel(true);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusNextPane,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.focusNextPane', 'Focus Next Terminal in Terminal Group'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.RightArrow,
            secondary: [keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.DownArrow],
            mac: {
                primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.RightArrow,
                secondary: [keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow]
            },
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.splitTerminalActive),
            // Should win over send sequence commands https://github.com/microsoft/vscode/issues/259326
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c) => {
            c.groupService.activeGroup?.focusNextPane();
            await c.groupService.showPanel(true);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ResizePaneLeft,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.resizePaneLeft', 'Resize Terminal Left'),
        keybinding: {
            linux: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.LeftArrow },
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.LeftArrow },
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c) => c.groupService.activeGroup?.resizePane(terminal_js_3.Direction.Left)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ResizePaneRight,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.resizePaneRight', 'Resize Terminal Right'),
        keybinding: {
            linux: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.RightArrow },
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.RightArrow },
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c) => c.groupService.activeGroup?.resizePane(terminal_js_3.Direction.Right)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ResizePaneUp,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.resizePaneUp', 'Resize Terminal Up'),
        keybinding: {
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.UpArrow },
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c) => c.groupService.activeGroup?.resizePane(terminal_js_3.Direction.Up)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ResizePaneDown,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.resizePaneDown', 'Resize Terminal Down'),
        keybinding: {
            mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyCode.DownArrow },
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c) => c.groupService.activeGroup?.resizePane(terminal_js_3.Direction.Down)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.Focus,
        title: terminalStrings_js_1.terminalStrings.focus,
        keybinding: {
            when: contextkey_js_1.ContextKeyExpr.and(accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, accessibilityConfiguration_js_1.accessibleViewOnLastLine, accessibilityConfiguration_js_1.accessibleViewCurrentProviderId.isEqualTo(accessibleView_js_1.AccessibleViewProviderId.Terminal)),
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c) => {
            const instance = c.service.activeInstance || await c.service.createTerminal({ location: terminal_js_1.TerminalLocation.Panel });
            if (!instance) {
                return;
            }
            c.service.setActiveInstance(instance);
            await focusActiveTerminal(instance, c);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusTabs,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.focus.tabsView', 'Focus Terminal Tabs View'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Backslash,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.tabsFocus, terminalContextKey_js_1.TerminalContextKeys.focus),
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c) => c.groupService.focusTabs()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusNext,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.focusNext', 'Focus Next Terminal Group'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageDown,
            mac: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.BracketRight
            },
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.editorFocus.negate()),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        run: async (c) => {
            c.groupService.setActiveGroupToNext();
            await c.groupService.showPanel(true);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusPrevious,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.focusPrevious', 'Focus Previous Terminal Group'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.PageUp,
            mac: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.BracketLeft
            },
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.editorFocus.negate()),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        run: async (c) => {
            c.groupService.setActiveGroupToPrevious();
            await c.groupService.showPanel(true);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.RunSelectedText,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.runSelectedText', 'Run Selected Text In Active Terminal'),
        run: async (c, accessor) => {
            const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
            const editor = codeEditorService.getActiveCodeEditor();
            if (!editor || !editor.hasModel()) {
                return;
            }
            const instance = await c.service.getActiveOrCreateInstance({ acceptsInput: true });
            const selection = editor.getSelection();
            let text;
            if (selection.isEmpty()) {
                text = editor.getModel().getLineContent(selection.selectionStartLineNumber).trim();
            }
            else {
                const endOfLinePreference = platform_js_1.isWindows ? model_js_1.EndOfLinePreference.LF : model_js_1.EndOfLinePreference.CRLF;
                text = editor.getModel().getValueInRange(selection, endOfLinePreference);
            }
            instance.sendText(text, true, true);
            await c.service.revealActiveTerminal(true);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.RunActiveFile,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.runActiveFile', 'Run Active File In Active Terminal'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c, accessor) => {
            const codeEditorService = accessor.get(codeEditorService_js_1.ICodeEditorService);
            const notificationService = accessor.get(notification_js_1.INotificationService);
            const workbenchEnvironmentService = accessor.get(environmentService_js_1.IWorkbenchEnvironmentService);
            const editor = codeEditorService.getActiveCodeEditor();
            if (!editor || !editor.hasModel()) {
                return;
            }
            const instance = await c.service.getActiveOrCreateInstance({ acceptsInput: true });
            const isRemote = instance ? instance.hasRemoteAuthority : (workbenchEnvironmentService.remoteAuthority ? true : false);
            const uri = editor.getModel().uri;
            if ((!isRemote && uri.scheme !== network_js_1.Schemas.file && uri.scheme !== network_js_1.Schemas.vscodeUserData) || (isRemote && uri.scheme !== network_js_1.Schemas.vscodeRemote)) {
                notificationService.warn((0, nls_js_1.localize)('workbench.action.terminal.runActiveFile.noFile', 'Only files on disk can be run in the terminal'));
                return;
            }
            // TODO: Convert this to ctrl+c, ctrl+v for pwsh?
            await instance.sendPath(uri, true);
            return c.groupService.showPanel();
        }
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollDownLine,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollDown', 'Scroll Down (Line)'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.PageDown,
            linux: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.DownArrow },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollDownLine()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollDownPage,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollDownPage', 'Scroll Down (Page)'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.PageDown,
            mac: { primary: keyCodes_js_1.KeyCode.PageDown },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollDownPage()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollToBottom,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollToBottom', 'Scroll to Bottom'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.End,
            linux: { primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.End },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollToBottom()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollUpLine,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollUp', 'Scroll Up (Line)'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.PageUp,
            linux: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.UpArrow },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollUpLine()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollUpPage,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollUpPage', 'Scroll Up (Page)'),
        f1: true,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.PageUp,
            mac: { primary: keyCodes_js_1.KeyCode.PageUp },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollUpPage()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ScrollToTop,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.scrollToTop', 'Scroll to Top'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Home,
            linux: { primary: keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Home },
            when: exports.sharedWhenClause.focusInAny_and_normalBuffer,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => xterm.scrollToTop()
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.ClearSelection,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.clearSelection', 'Clear Selection'),
        keybinding: {
            primary: keyCodes_js_1.KeyCode.Escape,
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focusInAny, terminalContextKey_js_1.TerminalContextKeys.textSelected, terminalContextKey_js_1.TerminalContextKeys.notFindVisible),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (xterm) => {
            if (xterm.hasSelection()) {
                xterm.clearSelection();
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ChangeIcon,
        title: terminalStrings_js_1.terminalStrings.changeIcon,
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c, _, args) => getResourceOrActiveInstance(c, args)?.changeIcon()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ChangeIconActiveTab,
        title: terminalStrings_js_1.terminalStrings.changeIcon,
        f1: false,
        precondition: exports.sharedWhenClause.terminalAvailable_and_singularSelection,
        run: async (c, accessor, args) => {
            let icon;
            if (c.groupService.lastAccessedMenu === 'inline-tab') {
                getResourceOrActiveInstance(c, args)?.changeIcon();
                return;
            }
            for (const terminal of getSelectedViewInstances(accessor) ?? []) {
                icon = await terminal.changeIcon(icon);
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ChangeColor,
        title: terminalStrings_js_1.terminalStrings.changeColor,
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c, _, args) => getResourceOrActiveInstance(c, args)?.changeColor()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ChangeColorActiveTab,
        title: terminalStrings_js_1.terminalStrings.changeColor,
        f1: false,
        precondition: exports.sharedWhenClause.terminalAvailable_and_singularSelection,
        run: async (c, accessor, args) => {
            let color;
            let i = 0;
            if (c.groupService.lastAccessedMenu === 'inline-tab') {
                getResourceOrActiveInstance(c, args)?.changeColor();
                return;
            }
            for (const terminal of getSelectedViewInstances(accessor) ?? []) {
                const skipQuickPick = i !== 0;
                // Always show the quickpick on the first iteration
                color = await terminal.changeColor(color, skipQuickPick);
                i++;
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.Rename,
        title: terminalStrings_js_1.terminalStrings.rename,
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c, accessor, args) => renameWithQuickPick(c, accessor, args)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.RenameActiveTab,
        title: terminalStrings_js_1.terminalStrings.rename,
        f1: false,
        keybinding: {
            primary: keyCodes_js_1.KeyCode.F2,
            mac: {
                primary: keyCodes_js_1.KeyCode.Enter
            },
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.tabsFocus),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable_and_singularSelection,
        run: async (c, accessor) => {
            const terminalGroupService = accessor.get(terminal_js_3.ITerminalGroupService);
            const notificationService = accessor.get(notification_js_1.INotificationService);
            const instances = getSelectedViewInstances(accessor);
            const firstInstance = instances?.[0];
            if (!firstInstance) {
                return;
            }
            if (terminalGroupService.lastAccessedMenu === 'inline-tab') {
                return renameWithQuickPick(c, accessor, firstInstance);
            }
            c.editingService.setEditingTerminal(firstInstance);
            c.editingService.setEditable(firstInstance, {
                validationMessage: value => validateTerminalName(value),
                onFinish: async (value, success) => {
                    // Cancel editing first as instance.rename will trigger a rerender automatically
                    c.editingService.setEditable(firstInstance, null);
                    c.editingService.setEditingTerminal(undefined);
                    if (success) {
                        const promises = [];
                        for (const instance of instances) {
                            promises.push((async () => {
                                await instance.rename(value);
                            })());
                        }
                        try {
                            await Promise.all(promises);
                        }
                        catch (e) {
                            notificationService.error(e);
                        }
                    }
                }
            });
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.DetachSession,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.detachSession', 'Detach Session'),
        run: (activeInstance) => activeInstance.detachProcessAndDispose(terminal_js_1.TerminalExitReason.User)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.AttachToSession,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.attachToSession', 'Attach to Session'),
        run: async (c, accessor) => {
            const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
            const labelService = accessor.get(label_js_1.ILabelService);
            const remoteAgentService = accessor.get(remoteAgentService_js_1.IRemoteAgentService);
            const notificationService = accessor.get(notification_js_1.INotificationService);
            const remoteAuthority = remoteAgentService.getConnection()?.remoteAuthority ?? undefined;
            const backend = await accessor.get(terminal_js_3.ITerminalInstanceService).getBackend(remoteAuthority);
            if (!backend) {
                throw new Error(`No backend registered for remote authority '${remoteAuthority}'`);
            }
            const terms = await backend.listProcesses();
            backend.reduceConnectionGraceTime();
            const unattachedTerms = terms.filter(term => !c.service.isAttachedToTerminal(term));
            const items = unattachedTerms.map(term => {
                const cwdLabel = labelService.getUriLabel(uri_js_1.URI.file(term.cwd));
                return {
                    label: term.title,
                    detail: term.workspaceName ? `${term.workspaceName} \u2E31 ${cwdLabel}` : cwdLabel,
                    description: term.pid ? String(term.pid) : '',
                    term
                };
            });
            if (items.length === 0) {
                notificationService.info((0, nls_js_1.localize)('noUnattachedTerminals', 'There are no unattached terminals to attach to'));
                return;
            }
            const selected = await quickInputService.pick(items, { canPickMany: false });
            if (selected) {
                const instance = await c.service.createTerminal({
                    config: { attachPersistentProcess: selected.term }
                });
                c.service.setActiveInstance(instance);
                await focusActiveTerminal(instance, c);
            }
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.ScrollToPreviousCommand,
        title: terminalStrings_js_1.terminalStrings.scrollToPreviousCommand,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.UpArrow,
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        icon: codicons_js_1.Codicon.arrowUp,
        menu: [
            {
                id: actions_js_2.MenuId.ViewTitle,
                group: 'navigation',
                order: 4,
                when: contextkey_js_1.ContextKeyExpr.equals('view', terminal_js_2.TERMINAL_VIEW_ID),
                isHiddenByDefault: true
            },
            ...[actions_js_2.MenuId.EditorTitle, actions_js_2.MenuId.CompactWindowEditorTitle].map(id => ({
                id,
                group: '1_shellIntegration',
                order: 4,
                when: contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeTerminal),
                isHiddenByDefault: true
            })),
        ],
        run: (activeInstance) => activeInstance.xterm?.markTracker.scrollToPreviousMark(undefined, undefined, activeInstance.capabilities.has(capabilities_js_1.TerminalCapability.CommandDetection))
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.ScrollToNextCommand,
        title: terminalStrings_js_1.terminalStrings.scrollToNextCommand,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.DownArrow,
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        icon: codicons_js_1.Codicon.arrowDown,
        menu: [
            {
                id: actions_js_2.MenuId.ViewTitle,
                group: 'navigation',
                order: 5,
                when: contextkey_js_1.ContextKeyExpr.equals('view', terminal_js_2.TERMINAL_VIEW_ID),
                isHiddenByDefault: true
            },
            ...[actions_js_2.MenuId.EditorTitle, actions_js_2.MenuId.CompactWindowEditorTitle].map(id => ({
                id,
                group: '1_shellIntegration',
                order: 5,
                when: contextkeys_js_1.ResourceContextKey.Scheme.isEqualTo(network_js_1.Schemas.vscodeTerminal),
                isHiddenByDefault: true
            })),
        ],
        run: (activeInstance) => {
            activeInstance.xterm?.markTracker.scrollToNextMark();
            activeInstance.focus();
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.SelectToPreviousCommand,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectToPreviousCommand', 'Select to Previous Command'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.UpArrow,
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (activeInstance) => {
            activeInstance.xterm?.markTracker.selectToPreviousMark();
            activeInstance.focus();
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.SelectToNextCommand,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectToNextCommand', 'Select to Next Command'),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.DownArrow,
            when: terminalContextKey_js_1.TerminalContextKeys.focus,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (activeInstance) => {
            activeInstance.xterm?.markTracker.selectToNextMark();
            activeInstance.focus();
        }
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.SelectToPreviousLine,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectToPreviousLine', 'Select to Previous Line'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (xterm, _, instance) => {
            xterm.markTracker.selectToPreviousLine();
            // prefer to call focus on the TerminalInstance for additional accessibility triggers
            (instance || xterm).focus();
        }
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.SelectToNextLine,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectToNextLine', 'Select to Next Line'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (xterm, _, instance) => {
            xterm.markTracker.selectToNextLine();
            // prefer to call focus on the TerminalInstance for additional accessibility triggers
            (instance || xterm).focus();
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.NewWithCwd,
        title: terminalStrings_js_1.terminalStrings.newWithCwd,
        metadata: {
            description: terminalStrings_js_1.terminalStrings.newWithCwd.value,
            args: [{
                    name: 'args',
                    schema: {
                        type: 'object',
                        required: ['cwd'],
                        properties: {
                            cwd: {
                                description: (0, nls_js_1.localize)('workbench.action.terminal.newWithCwd.cwd', "The directory to start the terminal at"),
                                type: 'string'
                            }
                        },
                    }
                }]
        },
        run: async (c, _, args) => {
            const cwd = args ? toOptionalString(args.cwd) : undefined;
            const instance = await c.service.createTerminal({ cwd });
            if (!instance) {
                return;
            }
            c.service.setActiveInstance(instance);
            await focusActiveTerminal(instance, c);
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.RenameWithArgs,
        title: terminalStrings_js_1.terminalStrings.renameWithArgs,
        metadata: {
            description: terminalStrings_js_1.terminalStrings.renameWithArgs.value,
            args: [{
                    name: 'args',
                    schema: {
                        type: 'object',
                        required: ['name'],
                        properties: {
                            name: {
                                description: (0, nls_js_1.localize)('workbench.action.terminal.renameWithArg.name', "The new name for the terminal"),
                                type: 'string',
                                minLength: 1
                            }
                        }
                    }
                }]
        },
        precondition: exports.sharedWhenClause.terminalAvailable,
        f1: false,
        run: async (activeInstance, c, accessor, args) => {
            const notificationService = accessor.get(notification_js_1.INotificationService);
            const name = args ? toOptionalString(args.name) : undefined;
            if (!name) {
                notificationService.warn((0, nls_js_1.localize)('workbench.action.terminal.renameWithArg.noName', "No name argument provided"));
                return;
            }
            activeInstance.rename(name);
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.Relaunch,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.relaunch', 'Relaunch Active Terminal'),
        run: (activeInstance) => activeInstance.relaunch()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.Split,
        title: terminalStrings_js_1.terminalStrings.split,
        precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.webExtensionContributedProfile),
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Digit5,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            mac: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backslash,
                secondary: [keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Digit5]
            },
            when: terminalContextKey_js_1.TerminalContextKeys.focus
        },
        icon: codicons_js_1.Codicon.splitHorizontal,
        run: async (c, accessor, args) => {
            const optionsOrProfile = (0, types_js_1.isObject)(args) ? args : undefined;
            const commandService = accessor.get(commands_js_1.ICommandService);
            const workspaceContextService = accessor.get(workspace_js_1.IWorkspaceContextService);
            const options = convertOptionsOrProfileToOptions(optionsOrProfile);
            const activeInstance = (await c.service.getInstanceHost(options?.location)).activeInstance;
            if (!activeInstance) {
                return;
            }
            const cwd = await getCwdForSplit(activeInstance, workspaceContextService.getWorkspace().folders, commandService, c.configService);
            if (cwd === undefined) {
                return;
            }
            const instance = await c.service.createTerminal({ location: { parentTerminal: activeInstance }, config: options?.config, cwd });
            await focusActiveTerminal(instance, c);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.SplitActiveTab,
        title: terminalStrings_js_1.terminalStrings.split,
        f1: false,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Digit5,
            mac: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backslash,
                secondary: [keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Digit5]
            },
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: terminalContextKey_js_1.TerminalContextKeys.tabsFocus
        },
        run: async (c, accessor) => {
            const instances = getSelectedViewInstances(accessor);
            if (instances) {
                const promises = [];
                for (const t of instances) {
                    promises.push((async () => {
                        await c.service.createTerminal({ location: { parentTerminal: t } });
                        await c.groupService.showPanel(true);
                    })());
                }
                await Promise.all(promises);
            }
        }
    });
    registerContextualInstanceAction({
        id: terminal_js_2.TerminalCommandId.Unsplit,
        title: terminalStrings_js_1.terminalStrings.unsplit,
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (instance, c) => {
            const group = c.groupService.getGroupForInstance(instance);
            if (group && group?.terminalInstances.length > 1) {
                c.groupService.unsplitInstance(instance);
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.JoinActiveTab,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.joinInstance', 'Join Terminals'),
        precondition: contextkey_js_1.ContextKeyExpr.and(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.tabsSingularSelection.toNegated()),
        run: async (c, accessor) => {
            const instances = getSelectedViewInstances(accessor);
            if (instances && instances.length > 1) {
                c.groupService.joinInstances(instances);
            }
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.Join,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.join', 'Join Terminals...'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c, accessor) => {
            const themeService = accessor.get(themeService_js_1.IThemeService);
            const notificationService = accessor.get(notification_js_1.INotificationService);
            const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
            const picks = [];
            if (c.groupService.instances.length <= 1) {
                notificationService.warn((0, nls_js_1.localize)('workbench.action.terminal.join.insufficientTerminals', 'Insufficient terminals for the join action'));
                return;
            }
            const otherInstances = c.groupService.instances.filter(i => i.instanceId !== c.groupService.activeInstance?.instanceId);
            for (const terminal of otherInstances) {
                const group = c.groupService.getGroupForInstance(terminal);
                if (group?.terminalInstances.length === 1) {
                    const iconId = (0, terminalIcon_js_1.getIconId)(accessor, terminal);
                    const label = `$(${iconId}): ${terminal.title}`;
                    const iconClasses = [];
                    const colorClass = (0, terminalIcon_js_1.getColorClass)(terminal);
                    if (colorClass) {
                        iconClasses.push(colorClass);
                    }
                    const uriClasses = (0, terminalIcon_js_1.getUriClasses)(terminal, themeService.getColorTheme().type);
                    if (uriClasses) {
                        iconClasses.push(...uriClasses);
                    }
                    picks.push({
                        terminal,
                        label,
                        iconClasses
                    });
                }
            }
            if (picks.length === 0) {
                notificationService.warn((0, nls_js_1.localize)('workbench.action.terminal.join.onlySplits', 'All terminals are joined already'));
                return;
            }
            const result = await quickInputService.pick(picks, {});
            if (result) {
                c.groupService.joinInstances([result.terminal, c.groupService.activeInstance]);
            }
        }
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.SplitInActiveWorkspace,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.splitInActiveWorkspace', 'Split Terminal (In Active Workspace)'),
        run: async (instance, c) => {
            const newInstance = await c.service.createTerminal({ location: { parentTerminal: instance } });
            if (newInstance?.target !== terminal_js_1.TerminalLocation.Editor) {
                await c.groupService.showPanel(true);
            }
        }
    });
    registerActiveXtermAction({
        id: terminal_js_2.TerminalCommandId.SelectAll,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectAll', 'Select All'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: [{
                // Don't use ctrl+a by default as that would override the common go to start
                // of prompt shell binding
                primary: 0,
                // Technically this doesn't need to be here as it will fall back to this
                // behavior anyway when handed to xterm.js, having this handled by VS Code
                // makes it easier for users to see how it works though.
                mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyA },
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
                when: terminalContextKey_js_1.TerminalContextKeys.focusInAny
            }],
        run: (xterm) => xterm.selectAll()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.New,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.new', 'Create New Terminal'),
        precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.webExtensionContributedProfile),
        icon: terminalIcons_js_1.newTerminalIcon,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Backquote,
            mac: { primary: keyCodes_js_1.KeyMod.WinCtrl | keyCodes_js_1.KeyMod.Shift | keyCodes_js_1.KeyCode.Backquote },
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib
        },
        run: async (c, accessor, args) => {
            let eventOrOptions = (0, types_js_1.isObject)(args) ? args : undefined;
            const workspaceContextService = accessor.get(workspace_js_1.IWorkspaceContextService);
            const commandService = accessor.get(commands_js_1.ICommandService);
            const editorGroupsService = accessor.get(editorGroupsService_js_1.IEditorGroupsService);
            const folders = workspaceContextService.getWorkspace().folders;
            if (eventOrOptions && (0, dom_js_1.isMouseEvent)(eventOrOptions) && (eventOrOptions.altKey || eventOrOptions.ctrlKey)) {
                await c.service.createTerminal({ location: { splitActiveTerminal: true } });
                return;
            }
            if (c.service.isProcessSupportRegistered) {
                eventOrOptions = !eventOrOptions || (0, dom_js_1.isMouseEvent)(eventOrOptions) ? {} : eventOrOptions;
                if ((0, window_js_1.isAuxiliaryWindow)((0, dom_js_1.getActiveWindow)()) && !eventOrOptions.location) {
                    eventOrOptions.location = { viewColumn: (0, editorGroupColumn_js_1.editorGroupToColumn)(editorGroupsService, editorGroupsService.activeGroup) };
                }
                let instance;
                if (folders.length <= 1) {
                    // Allow terminal service to handle the path when there is only a
                    // single root
                    instance = await c.service.createTerminal(eventOrOptions);
                }
                else {
                    const cwd = (await pickTerminalCwd(accessor))?.cwd;
                    if (!cwd) {
                        // Don't create the instance if the workspace picker was canceled
                        return;
                    }
                    eventOrOptions.cwd = cwd;
                    instance = await c.service.createTerminal(eventOrOptions);
                }
                c.service.setActiveInstance(instance);
                await focusActiveTerminal(instance, c);
            }
            else {
                if (c.profileService.contributedProfiles.length > 0) {
                    commandService.executeCommand(terminal_js_2.TerminalCommandId.NewWithProfile);
                }
                else {
                    commandService.executeCommand(terminal_js_2.TerminalCommandId.Toggle);
                }
            }
        }
    });
    async function killInstance(c, instance) {
        if (!instance) {
            return;
        }
        await c.service.safeDisposeTerminal(instance);
        if (c.groupService.instances.length > 0) {
            await c.groupService.showPanel(true);
        }
    }
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.Kill,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.kill', 'Kill the Active Terminal Instance'),
        precondition: contextkey_js_1.ContextKeyExpr.or(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        icon: terminalIcons_js_1.killTerminalIcon,
        run: async (c) => killInstance(c, c.groupService.activeInstance)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.KillViewOrEditor,
        title: terminalStrings_js_1.terminalStrings.kill,
        f1: false, // This is an internal command used for context menus
        precondition: contextkey_js_1.ContextKeyExpr.or(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        run: async (c) => killInstance(c, c.service.activeInstance)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.KillAll,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.killAll', 'Kill All Terminals'),
        precondition: contextkey_js_1.ContextKeyExpr.or(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        icon: codicons_js_1.Codicon.trash,
        run: async (c) => {
            const disposePromises = [];
            for (const instance of c.service.instances) {
                disposePromises.push(c.service.safeDisposeTerminal(instance));
            }
            await Promise.all(disposePromises);
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.KillEditor,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.killEditor', 'Kill the Active Terminal in Editor Area'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyW,
            win: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.F4, secondary: [keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyW] },
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, terminalContextKey_js_1.TerminalContextKeys.editorFocus)
        },
        run: (c, accessor) => accessor.get(commands_js_1.ICommandService).executeCommand(editorCommands_js_1.CLOSE_EDITOR_COMMAND_ID)
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.KillActiveTab,
        title: terminalStrings_js_1.terminalStrings.kill,
        f1: false,
        precondition: contextkey_js_1.ContextKeyExpr.or(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        keybinding: {
            primary: keyCodes_js_1.KeyCode.Delete,
            mac: {
                primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.Backspace,
                secondary: [keyCodes_js_1.KeyCode.Delete]
            },
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: terminalContextKey_js_1.TerminalContextKeys.tabsFocus
        },
        run: async (c, accessor) => {
            const disposePromises = [];
            for (const terminal of getSelectedViewInstances(accessor, true) ?? []) {
                disposePromises.push(c.service.safeDisposeTerminal(terminal));
            }
            await Promise.all(disposePromises);
            c.groupService.focusTabs();
        }
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.FocusHover,
        title: terminalStrings_js_1.terminalStrings.focusHover,
        precondition: contextkey_js_1.ContextKeyExpr.or(exports.sharedWhenClause.terminalAvailable, terminalContextKey_js_1.TerminalContextKeys.isOpen),
        keybinding: {
            primary: (0, keyCodes_js_1.KeyChord)(keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK, keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyI),
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.tabsFocus, terminalContextKey_js_1.TerminalContextKeys.focus)
        },
        run: (c) => c.groupService.focusHover()
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.Clear,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.clear', 'Clear'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        keybinding: [{
                primary: 0,
                mac: { primary: keyCodes_js_1.KeyMod.CtrlCmd | keyCodes_js_1.KeyCode.KeyK },
                // Weight is higher than work workbench contributions so the keybinding remains
                // highest priority when chords are registered afterwards
                weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 1,
                // Disable the keybinding when accessibility mode is enabled as chords include
                // important screen reader keybindings such as cmd+k, cmd+i to show the hover
                when: contextkey_js_1.ContextKeyExpr.or(contextkey_js_1.ContextKeyExpr.and(terminalContextKey_js_1.TerminalContextKeys.focus, accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED.negate()), contextkey_js_1.ContextKeyExpr.and(accessibility_js_1.CONTEXT_ACCESSIBILITY_MODE_ENABLED, accessibilityConfiguration_js_1.accessibleViewIsShown, accessibilityConfiguration_js_1.accessibleViewCurrentProviderId.isEqualTo(accessibleView_js_1.AccessibleViewProviderId.Terminal))),
            }],
        run: (activeInstance) => activeInstance.clearBuffer()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.SelectDefaultProfile,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.selectDefaultShell', 'Select Default Profile'),
        run: (c) => c.service.showProfileQuickPick('setDefault')
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.ConfigureTerminalSettings,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.openSettings', 'Configure Terminal Settings'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: (c, accessor) => accessor.get(preferences_js_1.IPreferencesService).openSettings({ jsonEditor: false, query: '@feature:terminal' })
    });
    registerActiveInstanceAction({
        id: terminal_js_2.TerminalCommandId.SetDimensions,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.setFixedDimensions', 'Set Fixed Dimensions'),
        precondition: exports.sharedWhenClause.terminalAvailable_and_opened,
        run: (activeInstance) => activeInstance.setFixedDimensions()
    });
    registerContextualInstanceAction({
        id: terminal_js_2.TerminalCommandId.SizeToContentWidth,
        title: terminalStrings_js_1.terminalStrings.toggleSizeToContentWidth,
        precondition: exports.sharedWhenClause.terminalAvailable_and_opened,
        keybinding: {
            primary: keyCodes_js_1.KeyMod.Alt | keyCodes_js_1.KeyCode.KeyZ,
            weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib,
            when: terminalContextKey_js_1.TerminalContextKeys.focus
        },
        run: (instance) => instance.toggleSizeToContentWidth()
    });
    registerTerminalAction({
        id: terminal_js_2.TerminalCommandId.SwitchTerminal,
        title: (0, nls_js_1.localize2)('workbench.action.terminal.switchTerminal', 'Switch Terminal'),
        precondition: exports.sharedWhenClause.terminalAvailable,
        run: async (c, accessor, args) => {
            const item = toOptionalString(args);
            if (!item) {
                return;
            }
            if (item === selectBox_js_1.SeparatorSelectOption.text) {
                c.service.refreshActiveGroup();
                return;
            }
            if (item === exports.switchTerminalShowTabsTitle) {
                accessor.get(configuration_js_1.IConfigurationService).updateValue(terminal_js_1.TerminalSettingId.TabsEnabled, true);
                return;
            }
            const terminalIndexRe = /^([0-9]+): /;
            const indexMatches = terminalIndexRe.exec(item);
            if (indexMatches) {
                c.groupService.setActiveGroupByIndex(Number(indexMatches[1]) - 1);
                return c.groupService.showPanel(true);
            }
            const quickSelectProfiles = c.profileService.availableProfiles;
            // Remove 'New ' from the selected item to get the profile name
            const profileSelection = item.substring(4);
            if (quickSelectProfiles) {
                const profile = quickSelectProfiles.find(profile => profile.profileName === profileSelection);
                if (profile) {
                    const instance = await c.service.createTerminal({
                        config: profile
                    });
                    c.service.setActiveInstance(instance);
                }
                else {
                    console.warn(`No profile with name "${profileSelection}"`);
                }
            }
            else {
                console.warn(`Unmatched terminal item: "${item}"`);
            }
        }
    });
}
function getSelectedViewInstances2(accessor, args) {
    const terminalService = accessor.get(terminal_js_3.ITerminalService);
    const result = [];
    const context = parseActionArgs(args);
    if (context && context.length > 0) {
        for (const instanceContext of context) {
            const instance = terminalService.getInstanceFromId(instanceContext.instanceId);
            if (instance) {
                result.push(instance);
            }
        }
        if (result.length > 0) {
            return result;
        }
    }
    return undefined;
}
function getSelectedViewInstances(accessor, args, args2) {
    const listService = accessor.get(listService_js_1.IListService);
    const terminalGroupService = accessor.get(terminal_js_3.ITerminalGroupService);
    const result = [];
    // Assign list only if it's an instance of TerminalTabList (#234791)
    const list = listService.lastFocusedList instanceof terminalTabsList_js_1.TerminalTabList ? listService.lastFocusedList : undefined;
    // Get selected tab list instance(s)
    const selections = list?.getSelection();
    // Get inline tab instance if there are not tab list selections #196578
    if (terminalGroupService.lastAccessedMenu === 'inline-tab' && !selections?.length) {
        const instance = terminalGroupService.activeInstance;
        return instance ? [terminalGroupService.activeInstance] : undefined;
    }
    if (!list || !selections) {
        return undefined;
    }
    const focused = list.getFocus();
    const viewInstances = terminalGroupService.instances;
    if (focused.length === 1 && !selections.includes(focused[0])) {
        // focused length is always a max of 1
        // if the focused one is not in the selected list, return that item
        result.push(viewInstances[focused[0]]);
        return result;
    }
    // multi-select
    for (const selection of selections) {
        result.push(viewInstances[selection]);
    }
    return result.filter(r => !!r);
}
function validateTerminalName(name) {
    if (!name || name.trim().length === 0) {
        return {
            content: (0, nls_js_1.localize)('emptyTerminalNameInfo', "Providing no name will reset it to the default value"),
            severity: notification_js_1.Severity.Info
        };
    }
    return null;
}
function isTerminalProfile(obj) {
    return (0, types_js_1.isObject)(obj) && 'profileName' in obj;
}
function convertOptionsOrProfileToOptions(optionsOrProfile) {
    if (isTerminalProfile(optionsOrProfile)) {
        return { config: optionsOrProfile, location: optionsOrProfile.location };
    }
    return optionsOrProfile;
}
let newWithProfileAction;
function refreshTerminalActions(detectedProfiles) {
    const profileEnum = (0, terminalProfiles_js_1.createProfileSchemaEnums)(detectedProfiles);
    newWithProfileAction?.dispose();
    // TODO: Use new register function
    newWithProfileAction = (0, actions_js_2.registerAction2)(class extends actions_js_2.Action2 {
        constructor() {
            super({
                id: terminal_js_2.TerminalCommandId.NewWithProfile,
                title: (0, nls_js_1.localize2)('workbench.action.terminal.newWithProfile', 'Create New Terminal (With Profile)'),
                f1: true,
                precondition: contextkey_js_1.ContextKeyExpr.or(terminalContextKey_js_1.TerminalContextKeys.processSupported, terminalContextKey_js_1.TerminalContextKeys.webExtensionContributedProfile),
                metadata: {
                    description: terminal_js_2.TerminalCommandId.NewWithProfile,
                    args: [{
                            name: 'args',
                            schema: {
                                type: 'object',
                                required: ['profileName'],
                                properties: {
                                    profileName: {
                                        description: (0, nls_js_1.localize)('workbench.action.terminal.newWithProfile.profileName', "The name of the profile to create"),
                                        type: 'string',
                                        enum: profileEnum.values,
                                        markdownEnumDescriptions: profileEnum.markdownDescriptions
                                    },
                                    location: {
                                        description: (0, nls_js_1.localize)('newWithProfile.location', "Where to create the terminal"),
                                        type: 'string',
                                        enum: ['view', 'editor'],
                                        enumDescriptions: [
                                            (0, nls_js_1.localize)('newWithProfile.location.view', 'Create the terminal in the terminal view'),
                                            (0, nls_js_1.localize)('newWithProfile.location.editor', 'Create the terminal in the editor'),
                                        ]
                                    }
                                }
                            }
                        }]
                },
            });
        }
        async run(accessor, eventOrOptionsOrProfile, profile) {
            const c = getTerminalServices(accessor);
            const workspaceContextService = accessor.get(workspace_js_1.IWorkspaceContextService);
            const commandService = accessor.get(commands_js_1.ICommandService);
            let event;
            let options;
            let instance;
            let cwd;
            if ((0, types_js_1.isObject)(eventOrOptionsOrProfile) && eventOrOptionsOrProfile && (0, types_js_1.hasKey)(eventOrOptionsOrProfile, { profileName: true })) {
                const config = c.profileService.availableProfiles.find(profile => profile.profileName === eventOrOptionsOrProfile.profileName);
                if (!config) {
                    throw new Error(`Could not find terminal profile "${eventOrOptionsOrProfile.profileName}"`);
                }
                options = { config };
                function isSimpleArgs(obj) {
                    return (0, types_js_1.isObject)(obj) && 'location' in obj;
                }
                if (isSimpleArgs(eventOrOptionsOrProfile)) {
                    switch (eventOrOptionsOrProfile.location) {
                        case 'editor':
                            options.location = terminal_js_1.TerminalLocation.Editor;
                            break;
                        case 'view':
                            options.location = terminal_js_1.TerminalLocation.Panel;
                            break;
                    }
                }
            }
            else if ((0, dom_js_1.isMouseEvent)(eventOrOptionsOrProfile) || (0, dom_js_1.isPointerEvent)(eventOrOptionsOrProfile) || (0, dom_js_1.isKeyboardEvent)(eventOrOptionsOrProfile)) {
                event = eventOrOptionsOrProfile;
                options = profile ? { config: profile } : undefined;
            }
            else {
                options = convertOptionsOrProfileToOptions(eventOrOptionsOrProfile);
            }
            // split terminal
            if (event && (event.altKey || event.ctrlKey)) {
                const parentTerminal = c.service.activeInstance;
                if (parentTerminal) {
                    await c.service.createTerminal({ location: { parentTerminal }, config: options?.config });
                    return;
                }
            }
            const folders = workspaceContextService.getWorkspace().folders;
            if (folders.length > 1) {
                // multi-root workspace, create root picker
                const options = {
                    placeHolder: (0, nls_js_1.localize)('workbench.action.terminal.newWorkspacePlaceholder', "Select current working directory for new terminal")
                };
                const workspace = await commandService.executeCommand(workspaceCommands_js_1.PICK_WORKSPACE_FOLDER_COMMAND_ID, [options]);
                if (!workspace) {
                    // Don't create the instance if the workspace picker was canceled
                    return;
                }
                cwd = workspace.uri;
            }
            if (options) {
                options.cwd = cwd;
                instance = await c.service.createTerminal(options);
            }
            else {
                instance = await c.service.showProfileQuickPick('createInstance', cwd);
            }
            if (instance) {
                c.service.setActiveInstance(instance);
                await focusActiveTerminal(instance, c);
            }
        }
    });
    return newWithProfileAction;
}
function getResourceOrActiveInstance(c, resource) {
    return c.service.getInstanceFromResource(toOptionalUri(resource)) || c.service.activeInstance;
}
async function pickTerminalCwd(accessor, cancel) {
    const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
    const labelService = accessor.get(label_js_1.ILabelService);
    const contextService = accessor.get(workspace_js_1.IWorkspaceContextService);
    const modelService = accessor.get(model_js_2.IModelService);
    const languageService = accessor.get(language_js_1.ILanguageService);
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const configurationResolverService = accessor.get(configurationResolver_js_1.IConfigurationResolverService);
    const folders = contextService.getWorkspace().folders;
    if (!folders.length) {
        return;
    }
    const folderCwdPairs = await Promise.all(folders.map(e => resolveWorkspaceFolderCwd(e, configurationService, configurationResolverService)));
    const shrinkedPairs = shrinkWorkspaceFolderCwdPairs(folderCwdPairs);
    if (shrinkedPairs.length === 1) {
        return shrinkedPairs[0];
    }
    const folderPicks = shrinkedPairs.map(pair => {
        const label = pair.folder.name;
        const description = pair.isOverridden
            ? (0, nls_js_1.localize)('workbench.action.terminal.overriddenCwdDescription', "(Overriden) {0}", labelService.getUriLabel(pair.cwd, { relative: !pair.isAbsolute }))
            : labelService.getUriLabel((0, resources_js_1.dirname)(pair.cwd), { relative: true });
        return {
            label,
            description: description !== label ? description : undefined,
            pair: pair,
            iconClasses: (0, getIconClasses_js_1.getIconClasses)(modelService, languageService, pair.cwd, files_js_1.FileKind.ROOT_FOLDER)
        };
    });
    const options = {
        placeHolder: (0, nls_js_1.localize)('workbench.action.terminal.newWorkspacePlaceholder', "Select current working directory for new terminal"),
        matchOnDescription: true,
        canPickMany: false,
    };
    const token = cancel || cancellation_js_1.CancellationToken.None;
    const pick = await quickInputService.pick(folderPicks, options, token);
    return pick?.pair;
}
async function resolveWorkspaceFolderCwd(folder, configurationService, configurationResolverService) {
    const cwdConfig = configurationService.getValue(terminal_js_1.TerminalSettingId.Cwd, { resource: folder.uri });
    if (!(0, types_js_1.isString)(cwdConfig) || cwdConfig.length === 0) {
        return { folder, cwd: folder.uri, isAbsolute: false, isOverridden: false };
    }
    const resolvedCwdConfig = await configurationResolverService.resolveAsync(folder, cwdConfig);
    return (0, path_js_1.isAbsolute)(resolvedCwdConfig) || resolvedCwdConfig.startsWith(configurationResolverExpression_js_1.ConfigurationResolverExpression.VARIABLE_LHS)
        ? { folder, isAbsolute: true, isOverridden: true, cwd: uri_js_1.URI.from({ ...folder.uri, path: resolvedCwdConfig }) }
        : { folder, isAbsolute: false, isOverridden: true, cwd: uri_js_1.URI.joinPath(folder.uri, resolvedCwdConfig) };
}
/**
 * Drops repeated CWDs, if any, by keeping the one which best matches the workspace folder. It also preserves the original order.
 */
function shrinkWorkspaceFolderCwdPairs(pairs) {
    const map = new Map();
    for (const pair of pairs) {
        const key = pair.cwd.toString();
        const value = map.get(key);
        if (!value || key === pair.folder.uri.toString()) {
            map.set(key, pair);
        }
    }
    const selectedPairs = new Set(map.values());
    const selectedPairsInOrder = pairs.filter(x => selectedPairs.has(x));
    return selectedPairsInOrder;
}
async function focusActiveTerminal(instance, c) {
    const target = instance
        ?? c.service.activeInstance
        ?? c.editorService.activeInstance
        ?? c.groupService.activeInstance;
    if (!target) {
        if (c.groupService.instances.length > 0) {
            await c.groupService.showPanel(true);
        }
        return;
    }
    await c.service.focusInstance(target);
}
async function renameWithQuickPick(c, accessor, resource) {
    let instance = resource;
    // Check if the 'instance' does not exist or if 'instance.rename' is not defined
    if (!instance || !instance?.rename) {
        // If not, obtain the resource instance using 'getResourceOrActiveInstance'
        instance = getResourceOrActiveInstance(c, resource);
    }
    if (instance) {
        const title = await accessor.get(quickInput_js_1.IQuickInputService).input({
            value: instance.title,
            prompt: (0, nls_js_1.localize)('workbench.action.terminal.rename.prompt', "Enter terminal name"),
        });
        if (title) {
            instance.rename(title);
        }
    }
}
function toOptionalUri(obj) {
    return uri_js_1.URI.isUri(obj) ? obj : undefined;
}
function toOptionalString(obj) {
    return (0, types_js_1.isString)(obj) ? obj : undefined;
}
