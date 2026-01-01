"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const partialCommandDetectionCapability_js_1 = require("../../../../../../platform/terminal/common/capabilities/partialCommandDetectionCapability.js");
const terminalTestHelpers_js_1 = require("../../../browser/terminalTestHelpers.js");
const event_js_1 = require("../../../../../../base/common/event.js");
suite('PartialCommandDetectionCapability', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let xterm;
    let capability;
    let addEvents;
    let onDidExecuteTextEmitter;
    function assertCommands(expectedLines) {
        (0, assert_1.deepStrictEqual)(capability.commands.map(e => e.line), expectedLines);
        (0, assert_1.deepStrictEqual)(addEvents.map(e => e.line), expectedLines);
    }
    setup(async () => {
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(new TerminalCtor({ allowProposedApi: true, cols: 80 }));
        onDidExecuteTextEmitter = store.add(new event_js_1.Emitter());
        capability = store.add(new partialCommandDetectionCapability_js_1.PartialCommandDetectionCapability(xterm, onDidExecuteTextEmitter.event));
        addEvents = [];
        store.add(capability.onCommandFinished(e => addEvents.push(e)));
    });
    test('should not add commands when the cursor position is too close to the left side', async () => {
        assertCommands([]);
        xterm.input('\x0d');
        await (0, terminalTestHelpers_js_1.writeP)(xterm, '\r\n');
        assertCommands([]);
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'a');
        xterm.input('\x0d');
        await (0, terminalTestHelpers_js_1.writeP)(xterm, '\r\n');
        assertCommands([]);
    });
    test('should add commands when the cursor position is not too close to the left side', async () => {
        assertCommands([]);
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'ab');
        xterm.input('\x0d');
        await (0, terminalTestHelpers_js_1.writeP)(xterm, '\r\n\r\n');
        assertCommands([0]);
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'cd');
        xterm.input('\x0d');
        await (0, terminalTestHelpers_js_1.writeP)(xterm, '\r\n');
        assertCommands([0, 2]);
    });
    test('onDidExecuteText should cause onDidCommandFinished to fire', async () => {
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'cd');
        onDidExecuteTextEmitter.fire();
        await (0, terminalTestHelpers_js_1.writeP)(xterm, 'pwd');
        onDidExecuteTextEmitter.fire();
        (0, assert_1.deepEqual)(addEvents.length, 2);
    });
});
