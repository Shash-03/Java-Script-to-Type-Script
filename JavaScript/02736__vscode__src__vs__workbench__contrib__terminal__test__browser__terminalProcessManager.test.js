"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const event_js_1 = require("../../../../../base/common/event.js");
const network_js_1 = require("../../../../../base/common/network.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const terminal_js_1 = require("../../browser/terminal.js");
const terminalProcessManager_js_1 = require("../../browser/terminalProcessManager.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
class TestTerminalChildProcess {
    get capabilities() { return []; }
    constructor(shouldPersist) {
        this.shouldPersist = shouldPersist;
        this.id = 0;
        this.onDidChangeProperty = event_js_1.Event.None;
        this.onProcessData = event_js_1.Event.None;
        this.onProcessExit = event_js_1.Event.None;
        this.onProcessReady = event_js_1.Event.None;
        this.onProcessTitleChanged = event_js_1.Event.None;
        this.onProcessShellTypeChanged = event_js_1.Event.None;
    }
    updateProperty(property, value) {
        throw new Error('Method not implemented.');
    }
    async start() { return undefined; }
    shutdown(immediate) { }
    input(data) { }
    sendSignal(signal) { }
    resize(cols, rows) { }
    clearBuffer() { }
    acknowledgeDataEvent(charCount) { }
    async setUnicodeVersion(version) { }
    async getInitialCwd() { return ''; }
    async getCwd() { return ''; }
    async processBinary(data) { }
    refreshProperty(property) { return Promise.resolve(''); }
}
class TestTerminalInstanceService {
    async getBackend() {
        return {
            onPtyHostExit: event_js_1.Event.None,
            onPtyHostUnresponsive: event_js_1.Event.None,
            onPtyHostResponsive: event_js_1.Event.None,
            onPtyHostRestart: event_js_1.Event.None,
            onDidMoveWindowInstance: event_js_1.Event.None,
            onDidRequestDetach: event_js_1.Event.None,
            createProcess: (shellLaunchConfig, cwd, cols, rows, unicodeVersion, env, windowsEnableConpty, shouldPersist) => new TestTerminalChildProcess(shouldPersist),
            getLatency: () => Promise.resolve([])
        };
    }
}
suite('Workbench - TerminalProcessManager', () => {
    let manager;
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(async () => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, store);
        const configurationService = instantiationService.get(configuration_js_1.IConfigurationService);
        await configurationService.setUserConfiguration('editor', { fontFamily: 'foo' });
        await configurationService.setUserConfiguration('terminal', {
            integrated: {
                fontFamily: 'bar',
                enablePersistentSessions: true,
                shellIntegration: {
                    enabled: false
                }
            }
        });
        configurationService.onDidChangeConfigurationEmitter.fire({
            affectsConfiguration: () => true,
        });
        instantiationService.stub(terminal_js_1.ITerminalInstanceService, new TestTerminalInstanceService());
        instantiationService.stub(terminal_js_1.ITerminalService, { setNextCommandId: async () => { } });
        manager = store.add(instantiationService.createInstance(terminalProcessManager_js_1.TerminalProcessManager, 1, undefined, undefined, undefined));
    });
    suite('process persistence', () => {
        suite('local', () => {
            test('regular terminal should persist', async () => {
                const p = await manager.createProcess({}, 1, 1, false);
                (0, assert_1.strictEqual)(p, undefined);
                (0, assert_1.strictEqual)(manager.shouldPersist, true);
            });
            test('task terminal should not persist', async () => {
                const p = await manager.createProcess({
                    isFeatureTerminal: true
                }, 1, 1, false);
                (0, assert_1.strictEqual)(p, undefined);
                (0, assert_1.strictEqual)(manager.shouldPersist, false);
            });
        });
        suite('remote', () => {
            const remoteCwd = uri_js_1.URI.from({
                scheme: network_js_1.Schemas.vscodeRemote,
                path: 'test/cwd'
            });
            test('regular terminal should persist', async () => {
                const p = await manager.createProcess({
                    cwd: remoteCwd
                }, 1, 1, false);
                (0, assert_1.strictEqual)(p, undefined);
                (0, assert_1.strictEqual)(manager.shouldPersist, true);
            });
            test('task terminal should not persist', async () => {
                const p = await manager.createProcess({
                    isFeatureTerminal: true,
                    cwd: remoteCwd
                }, 1, 1, false);
                (0, assert_1.strictEqual)(p, undefined);
                (0, assert_1.strictEqual)(manager.shouldPersist, false);
            });
        });
    });
});
