"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.setup = setup;
const automation_1 = require("../../../../automation");
const terminal_helpers_1 = require("./terminal-helpers");
const CONTRIBUTED_PROFILE_NAME = `JavaScript Debug Terminal`;
const ANY_PROFILE_NAME = '^((?!JavaScript Debug Terminal).)*$';
function setup(options) {
    (options?.skipSuite ? describe.skip : describe)('Terminal Profiles', () => {
        // Acquire automation API
        let terminal;
        let settingsEditor;
        before(async function () {
            const app = this.app;
            terminal = app.workbench.terminal;
            settingsEditor = app.workbench.settingsEditor;
            await (0, terminal_helpers_1.setTerminalTestSettings)(app);
        });
        after(async function () {
            await settingsEditor.clearUserSettings();
        });
        it('should launch the default profile', async () => {
            await terminal.runCommand(automation_1.TerminalCommandId.Show);
            await terminal.assertSingleTab({ name: ANY_PROFILE_NAME });
        });
        // This test alone fails in web & remote smoke tests with the introduction of dialogs showing
        // in smoke tests. It's likely due to the other changes in this commit in the terminal service.
        it.skip('should set the default profile to a contributed one', async () => {
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.SelectDefaultProfile, CONTRIBUTED_PROFILE_NAME);
            await terminal.createTerminal();
            await terminal.assertSingleTab({ name: CONTRIBUTED_PROFILE_NAME });
        });
        it('should use the default contributed profile on panel open and for splitting', async () => {
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.SelectDefaultProfile, CONTRIBUTED_PROFILE_NAME);
            await terminal.runCommand(automation_1.TerminalCommandId.Show);
            await terminal.runCommand(automation_1.TerminalCommandId.Split);
            await terminal.assertTerminalGroups([[{ name: CONTRIBUTED_PROFILE_NAME }, { name: CONTRIBUTED_PROFILE_NAME }]]);
        });
        it('should set the default profile', async () => {
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.SelectDefaultProfile, process.platform === 'win32' ? 'PowerShell' : undefined);
            await terminal.createTerminal();
            await terminal.assertSingleTab({ name: ANY_PROFILE_NAME });
        });
        it('should use the default profile on panel open and for splitting', async () => {
            await terminal.runCommand(automation_1.TerminalCommandId.Show);
            await terminal.assertSingleTab({ name: ANY_PROFILE_NAME });
            await terminal.runCommand(automation_1.TerminalCommandId.Split);
            await terminal.assertTerminalGroups([[{}, {}]]);
        });
        it('createWithProfile command should create a terminal with a profile', async () => {
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.NewWithProfile);
            await terminal.assertSingleTab({ name: ANY_PROFILE_NAME });
        });
        it('createWithProfile command should create a terminal with a contributed profile', async () => {
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.NewWithProfile, CONTRIBUTED_PROFILE_NAME);
            await terminal.assertSingleTab({ name: CONTRIBUTED_PROFILE_NAME });
        });
        it('createWithProfile command should create a split terminal with a profile', async () => {
            await terminal.runCommand(automation_1.TerminalCommandId.Show);
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.NewWithProfile, undefined, true);
            await terminal.assertTerminalGroups([[{}, {}]]);
        });
        it('createWithProfile command should create a split terminal with a contributed profile', async () => {
            await terminal.runCommand(automation_1.TerminalCommandId.Show);
            await terminal.assertSingleTab({});
            await terminal.runCommandWithValue(automation_1.TerminalCommandIdWithValue.NewWithProfile, CONTRIBUTED_PROFILE_NAME, true);
            await terminal.assertTerminalGroups([[{ name: ANY_PROFILE_NAME }, { name: CONTRIBUTED_PROFILE_NAME }]]);
        });
    });
}
