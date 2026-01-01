"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const commandDetectionCapability_js_1 = require("../../../../../../platform/terminal/common/capabilities/commandDetectionCapability.js");
const terminalTestHelpers_js_1 = require("../../../browser/terminalTestHelpers.js");
const workbenchTestServices_js_1 = require("../../../../../test/browser/workbenchTestServices.js");
class TestCommandDetectionCapability extends commandDetectionCapability_js_1.CommandDetectionCapability {
    clearCommands() {
        this._commands.length = 0;
    }
}
suite('CommandDetectionCapability', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let xterm;
    let capability;
    let addEvents;
    function assertCommands(expectedCommands) {
        (0, assert_1.deepStrictEqual)(capability.commands.map(e => e.command), expectedCommands.map(e => e.command));
        (0, assert_1.deepStrictEqual)(capability.commands.map(e => e.cwd), expectedCommands.map(e => e.cwd));
        (0, assert_1.deepStrictEqual)(capability.commands.map(e => e.exitCode), expectedCommands.map(e => e.exitCode));
        (0, assert_1.deepStrictEqual)(capability.commands.map(e => e.marker?.line), expectedCommands.map(e => e.marker?.line));
        // Ensure timestamps are set and were captured recently
        for (const command of capability.commands) {
            (0, assert_1.ok)(Math.abs(Date.now() - command.timestamp) < 2000);
            (0, assert_1.ok)(command.id, 'Expected command to have an assigned id');
        }
        (0, assert_1.deepStrictEqual)(addEvents, capability.commands);
        // Clear the commands to avoid re-asserting past commands
        addEvents.length = 0;
        capability.clearCommands();
    }
    async function printStandardCommand(prompt, command, output, cwd, exitCode) {
        if (cwd !== undefined) {
            capability.setCwd(cwd);
        }
        capability.handlePromptStart();
        await (0, terminalTestHelpers_js_1.writeP)(xterm, `\r${prompt}`);
        capability.handleCommandStart();
        await (0, terminalTestHelpers_js_1.writeP)(xterm, command);
        capability.handleCommandExecuted();
        await (0, terminalTestHelpers_js_1.writeP)(xterm, `\r\n${output}\r\n`);
        capability.handleCommandFinished(exitCode);
    }
    async function printCommandStart(prompt) {
        capability.handlePromptStart();
        await (0, terminalTestHelpers_js_1.writeP)(xterm, `\r${prompt}`);
        capability.handleCommandStart();
    }
    setup(async () => {
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(new TerminalCtor({ allowProposedApi: true, cols: 80 }));
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, store);
        capability = store.add(instantiationService.createInstance(TestCommandDetectionCapability, xterm));
        addEvents = [];
        store.add(capability.onCommandFinished(e => addEvents.push(e)));
        assertCommands([]);
    });
    test('should not add commands when no capability methods are triggered', async () => {
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'foo\r\nbar\r\n');
        assertCommands([]);
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'baz\r\n');
        assertCommands([]);
    });
    test('should add commands for expected capability method calls', async () => {
        await printStandardCommand('$ ', 'echo foo', 'foo', undefined, 0);
        await printCommandStart('$ ');
        assertCommands([{
                command: 'echo foo',
                exitCode: 0,
                cwd: undefined,
                marker: { line: 0 }
            }]);
    });
    test('should trim the command when command executed appears on the following line', async () => {
        await printStandardCommand('$ ', 'echo foo\r\n', 'foo', undefined, 0);
        await printCommandStart('$ ');
        assertCommands([{
                command: 'echo foo',
                exitCode: 0,
                cwd: undefined,
                marker: { line: 0 }
            }]);
    });
    suite('cwd', () => {
        test('should add cwd to commands when it\'s set', async () => {
            await printStandardCommand('$ ', 'echo foo', 'foo', '/home', 0);
            await printStandardCommand('$ ', 'echo bar', 'bar', '/home/second', 0);
            await printCommandStart('$ ');
            assertCommands([
                { command: 'echo foo', exitCode: 0, cwd: '/home', marker: { line: 0 } },
                { command: 'echo bar', exitCode: 0, cwd: '/home/second', marker: { line: 2 } }
            ]);
        });
        test('should add old cwd to commands if no cwd sequence is output', async () => {
            await printStandardCommand('$ ', 'echo foo', 'foo', '/home', 0);
            await printStandardCommand('$ ', 'echo bar', 'bar', undefined, 0);
            await printCommandStart('$ ');
            assertCommands([
                { command: 'echo foo', exitCode: 0, cwd: '/home', marker: { line: 0 } },
                { command: 'echo bar', exitCode: 0, cwd: '/home', marker: { line: 2 } }
            ]);
        });
        test('should use an undefined cwd if it\'s not set initially', async () => {
            await printStandardCommand('$ ', 'echo foo', 'foo', undefined, 0);
            await printStandardCommand('$ ', 'echo bar', 'bar', '/home', 0);
            await printCommandStart('$ ');
            assertCommands([
                { command: 'echo foo', exitCode: 0, cwd: undefined, marker: { line: 0 } },
                { command: 'echo bar', exitCode: 0, cwd: '/home', marker: { line: 2 } }
            ]);
        });
    });
});
