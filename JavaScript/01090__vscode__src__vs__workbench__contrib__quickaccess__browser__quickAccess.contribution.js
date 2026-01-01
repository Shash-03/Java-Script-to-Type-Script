"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const nls_js_1 = require("../../../../nls.js");
const quickAccess_js_1 = require("../../../../platform/quickinput/common/quickAccess.js");
const platform_js_1 = require("../../../../platform/registry/common/platform.js");
const helpQuickAccess_js_1 = require("../../../../platform/quickinput/browser/helpQuickAccess.js");
const viewQuickAccess_js_1 = require("./viewQuickAccess.js");
const commandsQuickAccess_js_1 = require("./commandsQuickAccess.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const keyCodes_js_1 = require("../../../../base/common/keyCodes.js");
const contextkey_js_1 = require("../../../../platform/contextkey/common/contextkey.js");
const quickaccess_js_1 = require("../../../browser/quickaccess.js");
const keybindingsRegistry_js_1 = require("../../../../platform/keybinding/common/keybindingsRegistry.js");
const editorContextKeys_js_1 = require("../../../../editor/common/editorContextKeys.js");
//#region Quick Access Proviers
const quickAccessRegistry = platform_js_1.Registry.as(quickAccess_js_1.Extensions.Quickaccess);
quickAccessRegistry.registerQuickAccessProvider({
    ctor: helpQuickAccess_js_1.HelpQuickAccessProvider,
    prefix: helpQuickAccess_js_1.HelpQuickAccessProvider.PREFIX,
    placeholder: (0, nls_js_1.localize)('helpQuickAccessPlaceholder', "Type '{0}' to get help on the actions you can take from here.", helpQuickAccess_js_1.HelpQuickAccessProvider.PREFIX),
    helpEntries: [{
            description: (0, nls_js_1.localize)('helpQuickAccess', "Show all Quick Access Providers"),
            commandCenterOrder: 70,
            commandCenterLabel: (0, nls_js_1.localize)('more', 'More')
        }]
});
quickAccessRegistry.registerQuickAccessProvider({
    ctor: viewQuickAccess_js_1.ViewQuickAccessProvider,
    prefix: viewQuickAccess_js_1.ViewQuickAccessProvider.PREFIX,
    contextKey: 'inViewsPicker',
    placeholder: (0, nls_js_1.localize)('viewQuickAccessPlaceholder', "Type the name of a view, output channel or terminal to open."),
    helpEntries: [{ description: (0, nls_js_1.localize)('viewQuickAccess', "Open View"), commandId: viewQuickAccess_js_1.OpenViewPickerAction.ID }]
});
quickAccessRegistry.registerQuickAccessProvider({
    ctor: commandsQuickAccess_js_1.CommandsQuickAccessProvider,
    prefix: commandsQuickAccess_js_1.CommandsQuickAccessProvider.PREFIX,
    contextKey: 'inCommandsPicker',
    placeholder: (0, nls_js_1.localize)('commandsQuickAccessPlaceholder', "Type the name of a command to run."),
    helpEntries: [{ description: (0, nls_js_1.localize)('commandsQuickAccess', "Show and Run Commands"), commandId: commandsQuickAccess_js_1.ShowAllCommandsAction.ID, commandCenterOrder: 20 }]
});
//#endregion
//#region Menu contributions
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarViewMenu, {
    group: '1_open',
    command: {
        id: commandsQuickAccess_js_1.ShowAllCommandsAction.ID,
        title: (0, nls_js_1.localize)({ key: 'miCommandPalette', comment: ['&& denotes a mnemonic'] }, "&&Command Palette...")
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarHelpMenu, {
    group: '1_welcome',
    command: {
        id: commandsQuickAccess_js_1.ShowAllCommandsAction.ID,
        title: (0, nls_js_1.localize)({ key: 'miShowAllCommands', comment: ['&& denotes a mnemonic'] }, "Show All Commands")
    },
    order: 2
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarViewMenu, {
    group: '1_open',
    command: {
        id: viewQuickAccess_js_1.OpenViewPickerAction.ID,
        title: (0, nls_js_1.localize)({ key: 'miOpenView', comment: ['&& denotes a mnemonic'] }, "&&Open View...")
    },
    order: 2
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.MenubarGoMenu, {
    group: '5_infile_nav',
    command: {
        id: 'workbench.action.gotoLine',
        title: (0, nls_js_1.localize)({ key: 'miGotoLine', comment: ['&& denotes a mnemonic'] }, "Go to &&Line/Column...")
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.GlobalActivity, {
    group: '1_command',
    command: {
        id: commandsQuickAccess_js_1.ShowAllCommandsAction.ID,
        title: (0, nls_js_1.localize)('commandPalette', "Command Palette...")
    },
    order: 1
});
actions_js_1.MenuRegistry.appendMenuItem(actions_js_1.MenuId.EditorContext, {
    group: 'z_commands',
    when: editorContextKeys_js_1.EditorContextKeys.editorSimpleInput.toNegated(),
    command: {
        id: commandsQuickAccess_js_1.ShowAllCommandsAction.ID,
        title: (0, nls_js_1.localize)('commandPalette', "Command Palette..."),
    },
    order: 1
});
//#endregion
//#region Workbench actions and commands
(0, actions_js_1.registerAction2)(commandsQuickAccess_js_1.ClearCommandHistoryAction);
(0, actions_js_1.registerAction2)(commandsQuickAccess_js_1.ShowAllCommandsAction);
(0, actions_js_1.registerAction2)(viewQuickAccess_js_1.OpenViewPickerAction);
(0, actions_js_1.registerAction2)(viewQuickAccess_js_1.QuickAccessViewPickerAction);
const inViewsPickerContextKey = 'inViewsPicker';
const inViewsPickerContext = contextkey_js_1.ContextKeyExpr.and(quickaccess_js_1.inQuickPickContext, contextkey_js_1.ContextKeyExpr.has(inViewsPickerContextKey));
const viewPickerKeybinding = viewQuickAccess_js_1.QuickAccessViewPickerAction.KEYBINDING;
const quickAccessNavigateNextInViewPickerId = 'workbench.action.quickOpenNavigateNextInViewPicker';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: quickAccessNavigateNextInViewPickerId,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50,
    handler: (0, quickaccess_js_1.getQuickNavigateHandler)(quickAccessNavigateNextInViewPickerId, true),
    when: inViewsPickerContext,
    primary: viewPickerKeybinding.primary,
    linux: viewPickerKeybinding.linux,
    mac: viewPickerKeybinding.mac
});
const quickAccessNavigatePreviousInViewPickerId = 'workbench.action.quickOpenNavigatePreviousInViewPicker';
keybindingsRegistry_js_1.KeybindingsRegistry.registerCommandAndKeybindingRule({
    id: quickAccessNavigatePreviousInViewPickerId,
    weight: keybindingsRegistry_js_1.KeybindingWeight.WorkbenchContrib + 50,
    handler: (0, quickaccess_js_1.getQuickNavigateHandler)(quickAccessNavigatePreviousInViewPickerId, false),
    when: inViewsPickerContext,
    primary: viewPickerKeybinding.primary | keyCodes_js_1.KeyMod.Shift,
    linux: viewPickerKeybinding.linux,
    mac: {
        primary: viewPickerKeybinding.mac.primary | keyCodes_js_1.KeyMod.Shift
    }
});
//#endregion
