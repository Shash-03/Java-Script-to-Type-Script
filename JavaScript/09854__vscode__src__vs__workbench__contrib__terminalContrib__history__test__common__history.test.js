"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const buffer_js_1 = require("../../../../../../base/common/buffer.js");
const network_js_1 = require("../../../../../../base/common/network.js");
const path_js_1 = require("../../../../../../base/common/path.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const process_js_1 = require("../../../../../../base/common/process.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const storage_js_1 = require("../../../../../../platform/storage/common/storage.js");
const remoteAgentService_js_1 = require("../../../../../services/remote/common/remoteAgentService.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const history_js_1 = require("../../common/history.js");
function getConfig(limit) {
    return {
        terminal: {
            integrated: {
                shellIntegration: {
                    history: limit
                }
            }
        }
    };
}
const expectedCommands = [
    'single line command',
    'git commit -m "A wrapped line in pwsh history\n\nSome commit description\n\nFixes #xyz"',
    'git status',
    'two "\nline"'
];
suite('Terminal history', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    suite('TerminalPersistedHistory', () => {
        let history;
        let instantiationService;
        let configurationService;
        setup(() => {
            configurationService = new testConfigurationService_js_1.TestConfigurationService(getConfig(5));
            instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
            instantiationService.set(configuration_js_1.IConfigurationService, configurationService);
            instantiationService.set(storage_js_1.IStorageService, store.add(new workbenchTestServices_js_1.TestStorageService()));
            history = store.add(instantiationService.createInstance((history_js_1.TerminalPersistedHistory), 'test'));
        });
        teardown(() => {
            instantiationService.dispose();
        });
        test('should support adding items to the cache and respect LRU', () => {
            history.add('foo', 1);
            (0, assert_1.deepStrictEqual)(Array.from(history.entries), [
                ['foo', 1]
            ]);
            history.add('bar', 2);
            (0, assert_1.deepStrictEqual)(Array.from(history.entries), [
                ['foo', 1],
                ['bar', 2]
            ]);
            history.add('foo', 1);
            (0, assert_1.deepStrictEqual)(Array.from(history.entries), [
                ['bar', 2],
                ['foo', 1]
            ]);
        });
        test('should support removing specific items', () => {
            history.add('1', 1);
            history.add('2', 2);
            history.add('3', 3);
            history.add('4', 4);
            history.add('5', 5);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 5);
            history.add('6', 6);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 5);
        });
        test('should limit the number of entries based on config', () => {
            history.add('1', 1);
            history.add('2', 2);
            history.add('3', 3);
            history.add('4', 4);
            history.add('5', 5);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 5);
            history.add('6', 6);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 5);
            configurationService.setUserConfiguration('terminal', getConfig(2).terminal);
            // eslint-disable-next-line local/code-no-any-casts
            configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 2);
            history.add('7', 7);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 2);
            configurationService.setUserConfiguration('terminal', getConfig(3).terminal);
            // eslint-disable-next-line local/code-no-any-casts
            configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 2);
            history.add('8', 8);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 3);
            history.add('9', 9);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 3);
        });
        test('should reload from storage service after recreation', () => {
            history.add('1', 1);
            history.add('2', 2);
            history.add('3', 3);
            (0, assert_1.strictEqual)(Array.from(history.entries).length, 3);
            const history2 = store.add(instantiationService.createInstance(history_js_1.TerminalPersistedHistory, 'test'));
            (0, assert_1.strictEqual)(Array.from(history2.entries).length, 3);
        });
    });
    suite('fetchBashHistory', () => {
        let fileScheme;
        let filePath;
        const fileContent = [
            'single line command',
            'git commit -m "A wrapped line in pwsh history',
            '',
            'Some commit description',
            '',
            'Fixes #xyz"',
            'git status',
            'two "',
            'line"'
        ].join('\n');
        let instantiationService;
        let remoteConnection = null;
        let remoteEnvironment = null;
        setup(() => {
            instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
            instantiationService.stub(files_js_1.IFileService, {
                async readFile(resource) {
                    const expected = uri_js_1.URI.from({ scheme: fileScheme, path: filePath });
                    (0, assert_1.strictEqual)(resource.scheme, expected.scheme);
                    (0, assert_1.strictEqual)(resource.path, expected.path);
                    return { value: buffer_js_1.VSBuffer.fromString(fileContent) };
                }
            });
            instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, {
                async getEnvironment() { return remoteEnvironment; },
                getConnection() { return remoteConnection; }
            });
        });
        teardown(() => {
            instantiationService.dispose();
        });
        if (!platform_js_1.isWindows) {
            suite('local', () => {
                let originalEnvValues;
                setup(() => {
                    originalEnvValues = { HOME: process_js_1.env['HOME'] };
                    process_js_1.env['HOME'] = '/home/user';
                    remoteConnection = { remoteAuthority: 'some-remote' };
                    fileScheme = network_js_1.Schemas.vscodeRemote;
                    filePath = '/home/user/.bash_history';
                });
                teardown(() => {
                    if (originalEnvValues['HOME'] === undefined) {
                        delete process_js_1.env['HOME'];
                    }
                    else {
                        process_js_1.env['HOME'] = originalEnvValues['HOME'];
                    }
                });
                test('current OS', async () => {
                    filePath = '/home/user/.bash_history';
                    (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchBashHistory)).commands, expectedCommands);
                });
            });
        }
        suite('remote', () => {
            let originalEnvValues;
            setup(() => {
                originalEnvValues = { HOME: process_js_1.env['HOME'] };
                process_js_1.env['HOME'] = '/home/user';
                remoteConnection = { remoteAuthority: 'some-remote' };
                fileScheme = network_js_1.Schemas.vscodeRemote;
                filePath = '/home/user/.bash_history';
            });
            teardown(() => {
                if (originalEnvValues['HOME'] === undefined) {
                    delete process_js_1.env['HOME'];
                }
                else {
                    process_js_1.env['HOME'] = originalEnvValues['HOME'];
                }
            });
            test('Windows', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Windows };
                (0, assert_1.strictEqual)(await instantiationService.invokeFunction(history_js_1.fetchBashHistory), undefined);
            });
            test('macOS', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Macintosh };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchBashHistory)).commands, expectedCommands);
            });
            test('Linux', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Linux };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchBashHistory)).commands, expectedCommands);
            });
        });
    });
    suite('fetchZshHistory', () => {
        let fileScheme;
        let filePath;
        const fileContentType = [
            {
                type: 'simple',
                content: [
                    'single line command',
                    'git commit -m "A wrapped line in pwsh history\\',
                    '\\',
                    'Some commit description\\',
                    '\\',
                    'Fixes #xyz"',
                    'git status',
                    'two "\\',
                    'line"'
                ].join('\n')
            },
            {
                type: 'extended',
                content: [
                    ': 1655252330:0;single line command',
                    ': 1655252330:0;git commit -m "A wrapped line in pwsh history\\',
                    '\\',
                    'Some commit description\\',
                    '\\',
                    'Fixes #xyz"',
                    ': 1655252330:0;git status',
                    ': 1655252330:0;two "\\',
                    'line"'
                ].join('\n')
            },
        ];
        let instantiationService;
        let remoteConnection = null;
        let remoteEnvironment = null;
        for (const { type, content } of fileContentType) {
            suite(type, () => {
                setup(() => {
                    instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
                    instantiationService.stub(files_js_1.IFileService, {
                        async readFile(resource) {
                            const expected = uri_js_1.URI.from({ scheme: fileScheme, path: filePath });
                            (0, assert_1.strictEqual)(resource.scheme, expected.scheme);
                            (0, assert_1.strictEqual)(resource.path, expected.path);
                            return { value: buffer_js_1.VSBuffer.fromString(content) };
                        }
                    });
                    instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, {
                        async getEnvironment() { return remoteEnvironment; },
                        getConnection() { return remoteConnection; }
                    });
                });
                teardown(() => {
                    instantiationService.dispose();
                });
                if (!platform_js_1.isWindows) {
                    suite('local', () => {
                        let originalEnvValues;
                        setup(() => {
                            originalEnvValues = { HOME: process_js_1.env['HOME'] };
                            process_js_1.env['HOME'] = '/home/user';
                            remoteConnection = { remoteAuthority: 'some-remote' };
                            fileScheme = network_js_1.Schemas.vscodeRemote;
                            filePath = '/home/user/.bash_history';
                        });
                        teardown(() => {
                            if (originalEnvValues['HOME'] === undefined) {
                                delete process_js_1.env['HOME'];
                            }
                            else {
                                process_js_1.env['HOME'] = originalEnvValues['HOME'];
                            }
                        });
                        test('current OS', async () => {
                            filePath = '/home/user/.zsh_history';
                            (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchZshHistory)).commands, expectedCommands);
                        });
                    });
                }
                suite('remote', () => {
                    let originalEnvValues;
                    setup(() => {
                        originalEnvValues = { HOME: process_js_1.env['HOME'] };
                        process_js_1.env['HOME'] = '/home/user';
                        remoteConnection = { remoteAuthority: 'some-remote' };
                        fileScheme = network_js_1.Schemas.vscodeRemote;
                        filePath = '/home/user/.zsh_history';
                    });
                    teardown(() => {
                        if (originalEnvValues['HOME'] === undefined) {
                            delete process_js_1.env['HOME'];
                        }
                        else {
                            process_js_1.env['HOME'] = originalEnvValues['HOME'];
                        }
                    });
                    test('Windows', async () => {
                        remoteEnvironment = { os: platform_js_1.OperatingSystem.Windows };
                        (0, assert_1.strictEqual)(await instantiationService.invokeFunction(history_js_1.fetchZshHistory), undefined);
                    });
                    test('macOS', async () => {
                        remoteEnvironment = { os: platform_js_1.OperatingSystem.Macintosh };
                        (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchZshHistory)).commands, expectedCommands);
                    });
                    test('Linux', async () => {
                        remoteEnvironment = { os: platform_js_1.OperatingSystem.Linux };
                        (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchZshHistory)).commands, expectedCommands);
                    });
                });
            });
        }
    });
    suite('fetchPwshHistory', () => {
        let fileScheme;
        let filePath;
        const fileContent = [
            'single line command',
            'git commit -m "A wrapped line in pwsh history`',
            '`',
            'Some commit description`',
            '`',
            'Fixes #xyz"',
            'git status',
            'two "`',
            'line"'
        ].join('\n');
        let instantiationService;
        let remoteConnection = null;
        let remoteEnvironment = null;
        setup(() => {
            instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
            instantiationService.stub(files_js_1.IFileService, {
                async readFile(resource) {
                    const expected = uri_js_1.URI.from({
                        scheme: fileScheme,
                        authority: remoteConnection?.remoteAuthority,
                        path: uri_js_1.URI.file(filePath).path
                    });
                    // Sanitize the encoded `/` chars as they don't impact behavior
                    (0, assert_1.strictEqual)(resource.toString().replaceAll('%5C', '/'), expected.toString().replaceAll('%5C', '/'));
                    return { value: buffer_js_1.VSBuffer.fromString(fileContent) };
                }
            });
            instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, {
                async getEnvironment() { return remoteEnvironment; },
                getConnection() { return remoteConnection; }
            });
        });
        teardown(() => {
            instantiationService.dispose();
        });
        suite('local', () => {
            let originalEnvValues;
            setup(() => {
                originalEnvValues = { HOME: process_js_1.env['HOME'], APPDATA: process_js_1.env['APPDATA'] };
                process_js_1.env['HOME'] = '/home/user';
                process_js_1.env['APPDATA'] = 'C:\\AppData';
                remoteConnection = { remoteAuthority: 'some-remote' };
                fileScheme = network_js_1.Schemas.vscodeRemote;
                filePath = '/home/user/.zsh_history';
                originalEnvValues = { HOME: process_js_1.env['HOME'], APPDATA: process_js_1.env['APPDATA'] };
            });
            teardown(() => {
                if (originalEnvValues['HOME'] === undefined) {
                    delete process_js_1.env['HOME'];
                }
                else {
                    process_js_1.env['HOME'] = originalEnvValues['HOME'];
                }
                if (originalEnvValues['APPDATA'] === undefined) {
                    delete process_js_1.env['APPDATA'];
                }
                else {
                    process_js_1.env['APPDATA'] = originalEnvValues['APPDATA'];
                }
            });
            test('current OS', async () => {
                if (platform_js_1.isWindows) {
                    filePath = (0, path_js_1.join)(process_js_1.env['APPDATA'], 'Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt');
                }
                else {
                    filePath = (0, path_js_1.join)(process_js_1.env['HOME'], '.local/share/powershell/PSReadline/ConsoleHost_history.txt');
                }
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchPwshHistory)).commands, expectedCommands);
            });
        });
        suite('remote', () => {
            let originalEnvValues;
            setup(() => {
                remoteConnection = { remoteAuthority: 'some-remote' };
                fileScheme = network_js_1.Schemas.vscodeRemote;
                originalEnvValues = { HOME: process_js_1.env['HOME'], APPDATA: process_js_1.env['APPDATA'] };
            });
            teardown(() => {
                if (originalEnvValues['HOME'] === undefined) {
                    delete process_js_1.env['HOME'];
                }
                else {
                    process_js_1.env['HOME'] = originalEnvValues['HOME'];
                }
                if (originalEnvValues['APPDATA'] === undefined) {
                    delete process_js_1.env['APPDATA'];
                }
                else {
                    process_js_1.env['APPDATA'] = originalEnvValues['APPDATA'];
                }
            });
            test('Windows', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Windows };
                process_js_1.env['APPDATA'] = 'C:\\AppData';
                filePath = 'C:\\AppData\\Microsoft\\Windows\\PowerShell\\PSReadLine\\ConsoleHost_history.txt';
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchPwshHistory)).commands, expectedCommands);
            });
            test('macOS', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Macintosh };
                process_js_1.env['HOME'] = '/home/user';
                filePath = '/home/user/.local/share/powershell/PSReadline/ConsoleHost_history.txt';
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchPwshHistory)).commands, expectedCommands);
            });
            test('Linux', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Linux };
                process_js_1.env['HOME'] = '/home/user';
                filePath = '/home/user/.local/share/powershell/PSReadline/ConsoleHost_history.txt';
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchPwshHistory)).commands, expectedCommands);
            });
        });
    });
    suite('fetchFishHistory', () => {
        let fileScheme;
        let filePath;
        const fileContent = [
            '- cmd: single line command',
            '  when: 1650000000',
            '- cmd: git commit -m "A wrapped line in pwsh history\\n\\nSome commit description\\n\\nFixes #xyz"',
            '  when: 1650000010',
            '- cmd: git status',
            '  when: 1650000020',
            '- cmd: two "\\nline"',
            '  when: 1650000030',
        ].join('\n');
        let instantiationService;
        let remoteConnection = null;
        let remoteEnvironment = null;
        setup(() => {
            instantiationService = new instantiationServiceMock_js_1.TestInstantiationService();
            instantiationService.stub(files_js_1.IFileService, {
                async readFile(resource) {
                    const expected = uri_js_1.URI.from({ scheme: fileScheme, path: filePath });
                    (0, assert_1.strictEqual)(resource.scheme, expected.scheme);
                    (0, assert_1.strictEqual)(resource.path, expected.path);
                    return { value: buffer_js_1.VSBuffer.fromString(fileContent) };
                }
            });
            instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, {
                async getEnvironment() { return remoteEnvironment; },
                getConnection() { return remoteConnection; }
            });
        });
        teardown(() => {
            instantiationService.dispose();
        });
        if (!platform_js_1.isWindows) {
            suite('local', () => {
                let originalEnvValues;
                setup(() => {
                    originalEnvValues = { HOME: process_js_1.env['HOME'] };
                    process_js_1.env['HOME'] = '/home/user';
                    remoteConnection = { remoteAuthority: 'some-remote' };
                    fileScheme = network_js_1.Schemas.vscodeRemote;
                    filePath = '/home/user/.local/share/fish/fish_history';
                });
                teardown(() => {
                    if (originalEnvValues['HOME'] === undefined) {
                        delete process_js_1.env['HOME'];
                    }
                    else {
                        process_js_1.env['HOME'] = originalEnvValues['HOME'];
                    }
                });
                test('current OS', async () => {
                    filePath = '/home/user/.local/share/fish/fish_history';
                    (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
                });
            });
            suite('local (overriden path)', () => {
                let originalEnvValues;
                setup(() => {
                    originalEnvValues = { XDG_DATA_HOME: process_js_1.env['XDG_DATA_HOME'] };
                    process_js_1.env['XDG_DATA_HOME'] = '/home/user/data-home';
                    remoteConnection = { remoteAuthority: 'some-remote' };
                    fileScheme = network_js_1.Schemas.vscodeRemote;
                    filePath = '/home/user/data-home/fish/fish_history';
                });
                teardown(() => {
                    if (originalEnvValues['XDG_DATA_HOME'] === undefined) {
                        delete process_js_1.env['XDG_DATA_HOME'];
                    }
                    else {
                        process_js_1.env['XDG_DATA_HOME'] = originalEnvValues['XDG_DATA_HOME'];
                    }
                });
                test('current OS', async () => {
                    filePath = '/home/user/data-home/fish/fish_history';
                    (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
                });
            });
        }
        suite('remote', () => {
            let originalEnvValues;
            setup(() => {
                originalEnvValues = { HOME: process_js_1.env['HOME'] };
                process_js_1.env['HOME'] = '/home/user';
                remoteConnection = { remoteAuthority: 'some-remote' };
                fileScheme = network_js_1.Schemas.vscodeRemote;
                filePath = '/home/user/.local/share/fish/fish_history';
            });
            teardown(() => {
                if (originalEnvValues['HOME'] === undefined) {
                    delete process_js_1.env['HOME'];
                }
                else {
                    process_js_1.env['HOME'] = originalEnvValues['HOME'];
                }
            });
            test('Windows', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Windows };
                (0, assert_1.strictEqual)(await instantiationService.invokeFunction(history_js_1.fetchFishHistory), undefined);
            });
            test('macOS', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Macintosh };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
            });
            test('Linux', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Linux };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
            });
        });
        suite('remote (overriden path)', () => {
            let originalEnvValues;
            setup(() => {
                originalEnvValues = { XDG_DATA_HOME: process_js_1.env['XDG_DATA_HOME'] };
                process_js_1.env['XDG_DATA_HOME'] = '/home/user/data-home';
                remoteConnection = { remoteAuthority: 'some-remote' };
                fileScheme = network_js_1.Schemas.vscodeRemote;
                filePath = '/home/user/data-home/fish/fish_history';
            });
            teardown(() => {
                if (originalEnvValues['XDG_DATA_HOME'] === undefined) {
                    delete process_js_1.env['XDG_DATA_HOME'];
                }
                else {
                    process_js_1.env['XDG_DATA_HOME'] = originalEnvValues['XDG_DATA_HOME'];
                }
            });
            test('Windows', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Windows };
                (0, assert_1.strictEqual)(await instantiationService.invokeFunction(history_js_1.fetchFishHistory), undefined);
            });
            test('macOS', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Macintosh };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
            });
            test('Linux', async () => {
                remoteEnvironment = { os: platform_js_1.OperatingSystem.Linux };
                (0, assert_1.deepStrictEqual)((await instantiationService.invokeFunction(history_js_1.fetchFishHistory)).commands, expectedCommands);
            });
        });
        suite('sanitizeFishHistoryCmd', () => {
            test('valid new-lines', () => {
                /**
                 * Valid new-lines have odd number of leading backslashes: \n, \\\n, \\\\\n
                 */
                const cases = [
                    '\\n',
                    '\\n at start',
                    'some \\n in the middle',
                    'at the end \\n',
                    '\\\\\\n',
                    '\\\\\\n valid at start',
                    'valid \\\\\\n in the middle',
                    'valid in the end \\\\\\n',
                    '\\\\\\\\\\n',
                    '\\\\\\\\\\n valid at start',
                    'valid \\\\\\\\\\n in the middle',
                    'valid in the end \\\\\\\\\\n',
                    'mixed valid \\r\\n',
                    'mixed valid \\\\\\r\\n',
                    'mixed valid \\r\\\\\\n',
                ];
                for (const x of cases) {
                    (0, assert_1.ok)((0, history_js_1.sanitizeFishHistoryCmd)(x).includes('\n'));
                }
            });
            test('invalid new-lines', () => {
                /**
                 * Invalid new-lines have even number of leading backslashes: \\n, \\\\n, \\\\\\n
                 */
                const cases = [
                    '\\\\n',
                    '\\\\n invalid at start',
                    'invalid \\\\n in the middle',
                    'invalid in the end \\\\n',
                    '\\\\\\\\n',
                    '\\\\\\\\n invalid at start',
                    'invalid \\\\\\\\n in the middle',
                    'invalid in the end \\\\\\\\n',
                    'mixed invalid \\r\\\\n',
                    'mixed invalid \\r\\\\\\\\n',
                    'echo "\\\\n"',
                ];
                for (const x of cases) {
                    (0, assert_1.ok)(!(0, history_js_1.sanitizeFishHistoryCmd)(x).includes('\n'));
                }
            });
        });
    });
});
