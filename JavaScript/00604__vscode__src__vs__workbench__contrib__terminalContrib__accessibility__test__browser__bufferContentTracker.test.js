"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const amdX_js_1 = require("../../../../../../amdX.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const contextMenuService_js_1 = require("../../../../../../platform/contextview/browser/contextMenuService.js");
const contextView_js_1 = require("../../../../../../platform/contextview/browser/contextView.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const mockKeybindingService_js_1 = require("../../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const layoutService_js_1 = require("../../../../../../platform/layout/browser/layoutService.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const capabilities_js_1 = require("../../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminalCapabilityStore_js_1 = require("../../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const terminal_js_1 = require("../../../../../../platform/terminal/common/terminal.js");
const themeService_js_1 = require("../../../../../../platform/theme/common/themeService.js");
const testThemeService_js_1 = require("../../../../../../platform/theme/test/common/testThemeService.js");
const terminalTestHelpers_js_1 = require("../../../../terminal/browser/terminalTestHelpers.js");
const xtermTerminal_js_1 = require("../../../../terminal/browser/xterm/xtermTerminal.js");
const bufferContentTracker_js_1 = require("../../browser/bufferContentTracker.js");
const lifecycle_js_1 = require("../../../../../services/lifecycle/common/lifecycle.js");
const workbenchTestServices_js_1 = require("../../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../../test/common/workbenchTestServices.js");
const accessibilitySignalService_js_1 = require("../../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const terminal_js_2 = require("../../../../terminal/browser/terminal.js");
const terminalConfigurationService_js_1 = require("../../../../terminal/browser/terminalConfigurationService.js");
const defaultTerminalConfig = {
    fontFamily: 'monospace',
    fontWeight: 'normal',
    fontWeightBold: 'normal',
    gpuAcceleration: 'off',
    scrollback: 1000,
    fastScrollSensitivity: 2,
    mouseWheelScrollSensitivity: 1,
    unicodeVersion: '6'
};
suite('Buffer Content Tracker', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let configurationService;
    let themeService;
    let xterm;
    let capabilities;
    let bufferTracker;
    const prompt = 'vscode-git:(prompt/more-tests)';
    const promptPlusData = 'vscode-git:(prompt/more-tests) ' + 'some data';
    setup(async () => {
        configurationService = new testConfigurationService_js_1.TestConfigurationService({ terminal: { integrated: defaultTerminalConfig } });
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        themeService = new testThemeService_js_1.TestThemeService();
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        instantiationService.stub(terminal_js_2.ITerminalConfigurationService, store.add(instantiationService.createInstance(terminalConfigurationService_js_1.TerminalConfigurationService)));
        instantiationService.stub(themeService_js_1.IThemeService, themeService);
        instantiationService.stub(terminal_js_1.ITerminalLogService, new log_js_1.NullLogService());
        instantiationService.stub(log_js_1.ILoggerService, store.add(new workbenchTestServices_js_2.TestLoggerService()));
        instantiationService.stub(contextView_js_1.IContextMenuService, store.add(instantiationService.createInstance(contextMenuService_js_1.ContextMenuService)));
        instantiationService.stub(lifecycle_js_1.ILifecycleService, store.add(new workbenchTestServices_js_1.TestLifecycleService()));
        instantiationService.stub(contextkey_js_1.IContextKeyService, store.add(new mockKeybindingService_js_1.MockContextKeyService()));
        // eslint-disable-next-line local/code-no-any-casts
        instantiationService.stub(accessibilitySignalService_js_1.IAccessibilitySignalService, {
            playSignal: async () => { },
            isSoundEnabled(signal) { return false; },
        });
        instantiationService.stub(layoutService_js_1.ILayoutService, new workbenchTestServices_js_1.TestLayoutService());
        capabilities = store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore());
        if (!platform_js_1.isWindows) {
            capabilities.add(capabilities_js_1.TerminalCapability.NaiveCwdDetection, null);
        }
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(instantiationService.createInstance(xtermTerminal_js_1.XtermTerminal, undefined, TerminalCtor, {
            cols: 80,
            rows: 30,
            xtermColorProvider: { getBackgroundColor: () => undefined },
            capabilities,
            disableShellIntegrationReporting: true
        }, undefined));
        const container = document.createElement('div');
        xterm.raw.open(container);
        configurationService = new testConfigurationService_js_1.TestConfigurationService({ terminal: { integrated: { tabs: { separator: ' - ', title: '${cwd}', description: '${cwd}' } } } });
        bufferTracker = store.add(instantiationService.createInstance(bufferContentTracker_js_1.BufferContentTracker, xterm));
    });
    test('should not clear the prompt line', async () => {
        assert_1.default.strictEqual(bufferTracker.lines.length, 0);
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, prompt);
        xterm.clearBuffer();
        bufferTracker.update();
        assert_1.default.deepStrictEqual(bufferTracker.lines, [prompt]);
    });
    test('repeated updates should not change the content', async () => {
        assert_1.default.strictEqual(bufferTracker.lines.length, 0);
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, prompt);
        bufferTracker.update();
        assert_1.default.deepStrictEqual(bufferTracker.lines, [prompt]);
        bufferTracker.update();
        assert_1.default.deepStrictEqual(bufferTracker.lines, [prompt]);
        bufferTracker.update();
        assert_1.default.deepStrictEqual(bufferTracker.lines, [prompt]);
    });
    test('should add lines in the viewport and scrollback', async () => {
        await writeAndAssertBufferState(promptPlusData, 38, xterm.raw, bufferTracker);
    });
    test('should add lines in the viewport and full scrollback', async () => {
        await writeAndAssertBufferState(promptPlusData, 1030, xterm.raw, bufferTracker);
    });
    test('should refresh viewport', async () => {
        await writeAndAssertBufferState(promptPlusData, 6, xterm.raw, bufferTracker);
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, '\x1b[3Ainserteddata');
        bufferTracker.update();
        assert_1.default.deepStrictEqual(bufferTracker.lines, [promptPlusData, promptPlusData, `${promptPlusData}inserteddata`, promptPlusData, promptPlusData, promptPlusData]);
    });
    test('should refresh viewport with full scrollback', async () => {
        const content = `${prompt}\r\n`.repeat(1030).trimEnd();
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, content);
        bufferTracker.update();
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, '\x1b[4Ainsertion');
        bufferTracker.update();
        const expected = content.split('\r\n');
        expected[1025] = `${prompt}insertion`;
        assert_1.default.deepStrictEqual(bufferTracker.lines[1025], `${prompt}insertion`);
    });
    test('should cap the size of the cached lines, removing old lines in favor of new lines', async () => {
        const content = `${prompt}\r\n`.repeat(1036).trimEnd();
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, content);
        bufferTracker.update();
        const expected = content.split('\r\n');
        // delete the 6 lines that should be trimmed
        for (let i = 0; i < 6; i++) {
            expected.pop();
        }
        // insert a new character
        await (0, terminalTestHelpers_js_1.writeP)(xterm.raw, '\x1b[2Ainsertion');
        bufferTracker.update();
        expected[1027] = `${prompt}insertion`;
        assert_1.default.strictEqual(bufferTracker.lines.length, expected.length);
        assert_1.default.deepStrictEqual(bufferTracker.lines, expected);
    });
});
async function writeAndAssertBufferState(data, rows, terminal, bufferTracker) {
    const content = `${data}\r\n`.repeat(rows).trimEnd();
    await (0, terminalTestHelpers_js_1.writeP)(terminal, content);
    bufferTracker.update();
    assert_1.default.strictEqual(bufferTracker.lines.length, rows);
    assert_1.default.deepStrictEqual(bufferTracker.lines, content.split('\r\n'));
}
