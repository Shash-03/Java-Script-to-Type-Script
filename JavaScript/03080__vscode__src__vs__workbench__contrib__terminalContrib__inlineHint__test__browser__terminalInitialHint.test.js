"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const shellIntegrationAddon_js_1 = require("../../../../../../platform/terminal/common/xterm/shellIntegrationAddon.js");
const workbenchTestServices_js_1 = require("../../../../../test/browser/workbenchTestServices.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const dom_js_1 = require("../../../../../../base/browser/dom.js");
const event_js_1 = require("../../../../../../base/common/event.js");
const assert_1 = require("assert");
const extensions_js_1 = require("../../../../../../platform/extensions/common/extensions.js");
const amdX_js_1 = require("../../../../../../amdX.js");
const constants_js_1 = require("../../../../chat/common/constants.js");
const terminal_initialHint_contribution_js_1 = require("../../browser/terminal.initialHint.contribution.js");
suite('Terminal Initial Hint Addon', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let eventCount = 0;
    let xterm;
    let initialHintAddon;
    const onDidChangeAgentsEmitter = new event_js_1.Emitter();
    const onDidChangeAgents = onDidChangeAgentsEmitter.event;
    const agent = {
        id: 'termminal',
        name: 'terminal',
        extensionId: new extensions_js_1.ExtensionIdentifier('test'),
        extensionVersion: undefined,
        extensionPublisherId: 'test',
        extensionDisplayName: 'test',
        metadata: {},
        slashCommands: [{ name: 'test', description: 'test' }],
        disambiguation: [],
        locations: [constants_js_1.ChatAgentLocation.fromRaw('terminal')],
        modes: [constants_js_1.ChatModeKind.Ask],
        invoke: async () => { return {}; }
    };
    const editorAgent = {
        id: 'editor',
        name: 'editor',
        extensionId: new extensions_js_1.ExtensionIdentifier('test-editor'),
        extensionVersion: undefined,
        extensionPublisherId: 'test-editor',
        extensionDisplayName: 'test-editor',
        metadata: {},
        slashCommands: [{ name: 'test', description: 'test' }],
        locations: [constants_js_1.ChatAgentLocation.fromRaw('editor')],
        modes: [constants_js_1.ChatModeKind.Ask],
        disambiguation: [],
        invoke: async () => { return {}; }
    };
    setup(async () => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)({}, store);
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(new TerminalCtor());
        const shellIntegrationAddon = store.add(new shellIntegrationAddon_js_1.ShellIntegrationAddon('', true, undefined, undefined, new log_js_1.NullLogService));
        initialHintAddon = store.add(instantiationService.createInstance(terminal_initialHint_contribution_js_1.InitialHintAddon, shellIntegrationAddon.capabilities, onDidChangeAgents));
        store.add(initialHintAddon.onDidRequestCreateHint(() => eventCount++));
        const testContainer = document.createElement('div');
        (0, dom_js_1.getActiveDocument)().body.append(testContainer);
        xterm.open(testContainer);
        xterm.loadAddon(shellIntegrationAddon);
        xterm.loadAddon(initialHintAddon);
    });
    suite('Chat providers', () => {
        test('hint is not shown when there are no chat providers', () => {
            eventCount = 0;
            xterm.focus();
            (0, assert_1.strictEqual)(eventCount, 0);
        });
        test('hint is not shown when there is just an editor agent', () => {
            eventCount = 0;
            onDidChangeAgentsEmitter.fire(editorAgent);
            xterm.focus();
            (0, assert_1.strictEqual)(eventCount, 0);
        });
        test('hint is shown when there is a terminal chat agent', () => {
            eventCount = 0;
            onDidChangeAgentsEmitter.fire(editorAgent);
            xterm.focus();
            (0, assert_1.strictEqual)(eventCount, 0);
            onDidChangeAgentsEmitter.fire(agent);
            (0, assert_1.strictEqual)(eventCount, 1);
        });
        test('hint is not shown again when another terminal chat agent is added if it has already shown', () => {
            eventCount = 0;
            onDidChangeAgentsEmitter.fire(agent);
            xterm.focus();
            (0, assert_1.strictEqual)(eventCount, 1);
            onDidChangeAgentsEmitter.fire(agent);
            (0, assert_1.strictEqual)(eventCount, 1);
        });
    });
});
