"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const dom_js_1 = require("../../../../../base/browser/dom.js");
const window_js_1 = require("../../../../../base/browser/window.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const fontInfo_js_1 = require("../../../../../editor/common/config/fontInfo.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const terminal_js_1 = require("../../browser/terminal.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
suite('Workbench - TerminalConfigurationService', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let configurationService;
    let terminalConfigurationService;
    setup(() => {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, store);
        configurationService = instantiationService.get(configuration_js_1.IConfigurationService);
        terminalConfigurationService = instantiationService.get(terminal_js_1.ITerminalConfigurationService);
    });
    suite('config', () => {
        test('should update on any change to terminal.integrated', () => {
            const originalConfig = terminalConfigurationService.config;
            configurationService.onDidChangeConfigurationEmitter.fire({
                affectsConfiguration: configuration => configuration.startsWith('terminal.integrated'),
                affectedKeys: new Set(['terminal.integrated.fontWeight']),
                change: null,
                source: configuration_js_1.ConfigurationTarget.USER
            });
            (0, assert_1.notStrictEqual)(terminalConfigurationService.config, originalConfig, 'Object reference must change');
        });
        suite('onConfigChanged', () => {
            test('should fire on any change to terminal.integrated', async () => {
                await new Promise(r => {
                    store.add(terminalConfigurationService.onConfigChanged(() => r()));
                    configurationService.onDidChangeConfigurationEmitter.fire({
                        affectsConfiguration: configuration => configuration.startsWith('terminal.integrated'),
                        affectedKeys: new Set(['terminal.integrated.fontWeight']),
                        change: null,
                        source: configuration_js_1.ConfigurationTarget.USER
                    });
                });
            });
        });
    });
    function createTerminalConfigationService(config, linuxDistro) {
        const instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
        instantiationService.set(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService(config));
        const terminalConfigurationService = store.add(instantiationService.createInstance(workbenchTestServices_js_1.TestTerminalConfigurationService));
        instantiationService.set(terminal_js_1.ITerminalConfigurationService, terminalConfigurationService);
        terminalConfigurationService.setPanelContainer(window_js_1.mainWindow.document.body);
        if (linuxDistro) {
            terminalConfigurationService.fontMetrics.linuxDistro = linuxDistro;
        }
        return terminalConfigurationService;
    }
    suite('getFont', () => {
        test('fontFamily', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: { fontFamily: 'foo' },
                terminal: { integrated: { fontFamily: 'bar' } }
            });
            (0, assert_1.ok)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontFamily.startsWith('bar'), 'terminal.integrated.fontFamily should be selected over editor.fontFamily');
        });
        test('fontFamily (Linux Fedora)', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: { fontFamily: 'foo' },
                terminal: { integrated: { fontFamily: null } }
            }, terminal_js_1.LinuxDistro.Fedora);
            (0, assert_1.ok)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontFamily.startsWith('\'DejaVu Sans Mono\''), 'Fedora should have its font overridden when terminal.integrated.fontFamily not set');
        });
        test('fontFamily (Linux Ubuntu)', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: { fontFamily: 'foo' },
                terminal: { integrated: { fontFamily: null } }
            }, terminal_js_1.LinuxDistro.Ubuntu);
            (0, assert_1.ok)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontFamily.startsWith('\'Ubuntu Mono\''), 'Ubuntu should have its font overridden when terminal.integrated.fontFamily not set');
        });
        test('fontFamily (Linux Unknown)', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: { fontFamily: 'foo' },
                terminal: { integrated: { fontFamily: null } }
            });
            (0, assert_1.ok)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontFamily.startsWith('foo'), 'editor.fontFamily should be the fallback when terminal.integrated.fontFamily not set');
        });
        test('fontSize 10', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo',
                    fontSize: 9
                },
                terminal: {
                    integrated: {
                        fontFamily: 'bar',
                        fontSize: 10
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, 10, 'terminal.integrated.fontSize should be selected over editor.fontSize');
        });
        test('fontSize 0', () => {
            let terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo'
                },
                terminal: {
                    integrated: {
                        fontFamily: null,
                        fontSize: 0
                    }
                }
            }, terminal_js_1.LinuxDistro.Ubuntu);
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, 8, 'The minimum terminal font size (with adjustment) should be used when terminal.integrated.fontSize less than it');
            terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo'
                },
                terminal: {
                    integrated: {
                        fontFamily: null,
                        fontSize: 0
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, 6, 'The minimum terminal font size should be used when terminal.integrated.fontSize less than it');
        });
        test('fontSize 1500', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo'
                },
                terminal: {
                    integrated: {
                        fontFamily: 0,
                        fontSize: 1500
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, 100, 'The maximum terminal font size should be used when terminal.integrated.fontSize more than it');
        });
        test('fontSize null', () => {
            let terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo'
                },
                terminal: {
                    integrated: {
                        fontFamily: 0,
                        fontSize: null
                    }
                }
            }, terminal_js_1.LinuxDistro.Ubuntu);
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, fontInfo_js_1.EDITOR_FONT_DEFAULTS.fontSize + 2, 'The default editor font size (with adjustment) should be used when terminal.integrated.fontSize is not set');
            terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo'
                },
                terminal: {
                    integrated: {
                        fontFamily: 0,
                        fontSize: null
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).fontSize, fontInfo_js_1.EDITOR_FONT_DEFAULTS.fontSize, 'The default editor font size should be used when terminal.integrated.fontSize is not set');
        });
        test('lineHeight 2', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo',
                    lineHeight: 1
                },
                terminal: {
                    integrated: {
                        fontFamily: 0,
                        lineHeight: 2
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).lineHeight, 2, 'terminal.integrated.lineHeight should be selected over editor.lineHeight');
        });
        test('lineHeight 0', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'foo',
                    lineHeight: 1
                },
                terminal: {
                    integrated: {
                        fontFamily: 0,
                        lineHeight: 0
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.getFont((0, dom_js_1.getActiveWindow)()).lineHeight, platform_js_1.isLinux ? 1.1 : 1, 'editor.lineHeight should be the default when terminal.integrated.lineHeight not set');
        });
    });
    suite('configFontIsMonospace', () => {
        test('isMonospace monospace', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                terminal: {
                    integrated: {
                        fontFamily: 'monospace'
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), true, 'monospace is monospaced');
        });
        test('isMonospace sans-serif', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                terminal: {
                    integrated: {
                        fontFamily: 'sans-serif'
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), false, 'sans-serif is not monospaced');
        });
        test('isMonospace serif', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                terminal: {
                    integrated: {
                        fontFamily: 'serif'
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), false, 'serif is not monospaced');
        });
        test('isMonospace monospace falls back to editor.fontFamily', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'monospace'
                },
                terminal: {
                    integrated: {
                        fontFamily: null
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), true, 'monospace is monospaced');
        });
        test('isMonospace sans-serif falls back to editor.fontFamily', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'sans-serif'
                },
                terminal: {
                    integrated: {
                        fontFamily: null
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), false, 'sans-serif is not monospaced');
        });
        test('isMonospace serif falls back to editor.fontFamily', () => {
            const terminalConfigurationService = createTerminalConfigationService({
                editor: {
                    fontFamily: 'serif'
                },
                terminal: {
                    integrated: {
                        fontFamily: null
                    }
                }
            });
            (0, assert_1.strictEqual)(terminalConfigurationService.configFontIsMonospace(), false, 'serif is not monospaced');
        });
    });
});
