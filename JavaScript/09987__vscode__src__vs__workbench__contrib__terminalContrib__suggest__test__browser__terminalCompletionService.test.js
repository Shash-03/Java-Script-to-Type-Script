"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const uri_js_1 = require("../../../../../../base/common/uri.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const terminalCompletionService_js_1 = require("../../browser/terminalCompletionService.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const assert_1 = __importStar(require("assert"));
const platform_js_1 = require("../../../../../../base/common/platform.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const terminalCapabilityStore_js_1 = require("../../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const shellEnvDetectionCapability_js_1 = require("../../../../../../platform/terminal/common/capabilities/shellEnvDetectionCapability.js");
const capabilities_js_1 = require("../../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminalCompletionItem_js_1 = require("../../browser/terminalCompletionItem.js");
const strings_js_1 = require("../../../../../../base/common/strings.js");
const terminal_js_1 = require("../../../../../../platform/terminal/common/terminal.js");
const terminalGitBashHelpers_js_1 = require("../../browser/terminalGitBashHelpers.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const terminalSuggestConfiguration_js_1 = require("../../common/terminalSuggestConfiguration.js");
const workbenchTestServices_js_2 = require("../../../../../test/browser/workbenchTestServices.js");
const pathSeparator = platform_js_1.isWindows ? '\\' : '/';
/**
 * Assert the set of completions exist exactly, including their order.
 */
function assertCompletions(actual, expected, expectedConfig, pathSep) {
    const sep = pathSep ?? pathSeparator;
    assert_1.default.deepStrictEqual(actual?.map(e => ({
        label: e.label,
        detail: e.detail ?? '',
        kind: e.kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder,
        replacementRange: e.replacementRange,
    })), expected.map(e => ({
        label: e.label.replaceAll('/', sep),
        detail: e.detail ? e.detail.replaceAll('/', sep) : '',
        kind: e.kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder,
        replacementRange: expectedConfig.replacementRange,
    })));
}
/**
 * Assert a set of completions exist within the actual set.
 */
function assertPartialCompletionsExist(actual, expectedPartial, expectedConfig) {
    if (!actual) {
        (0, assert_1.fail)();
    }
    const expectedMapped = expectedPartial.map(e => ({
        label: e.label.replaceAll('/', pathSeparator),
        detail: e.detail ? e.detail.replaceAll('/', pathSeparator) : '',
        kind: e.kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder,
        replacementRange: expectedConfig.replacementRange,
    }));
    for (const expectedItem of expectedMapped) {
        assert_1.default.deepStrictEqual(actual.map(e => ({
            label: e.label,
            detail: e.detail ?? '',
            kind: e.kind ?? terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder,
            replacementRange: e.replacementRange,
        })).find(e => e.detail === expectedItem.detail), expectedItem);
    }
}
const testEnv = {
    HOME: '/home/user',
    USERPROFILE: '/home/user'
};
let homeDir = platform_js_1.isWindows ? testEnv['USERPROFILE'] : testEnv['HOME'];
if (!homeDir.endsWith('/')) {
    homeDir += '/';
}
const standardTildeItem = Object.freeze({ label: '~', detail: homeDir });
suite('TerminalCompletionService', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let configurationService;
    let capabilities;
    let validResources;
    let childResources;
    let terminalCompletionService;
    const provider = 'testProvider';
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_2.workbenchInstantiationService)({
            pathService: () => new workbenchTestServices_js_2.TestPathService(uri_js_1.URI.file(homeDir ?? '/')),
        }, store);
        const normalizePath = (path) => path === '/' ? path : path.replace(/\/+$/, '');
        const doesResourceExist = (resource) => validResources.some(e => normalizePath(e.path) === normalizePath(resource.path)) || childResources.some(e => normalizePath(e.resource.path) === normalizePath(resource.path));
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
        instantiationService.stub(terminal_js_1.ITerminalLogService, new log_js_1.NullLogService());
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        instantiationService.stub(files_js_1.IFileService, {
            async stat(resource) {
                if (!doesResourceExist(resource)) {
                    throw new Error('Doesn\'t exist');
                }
                return (0, workbenchTestServices_js_1.createFileStat)(resource);
            },
            async resolve(resource, options) {
                if (!doesResourceExist(resource)) {
                    throw new Error('Doesn\'t exist');
                }
                const children = childResources.filter(child => {
                    const childFsPath = child.resource.path.replace(/\/$/, '');
                    const parentFsPath = resource.path.replace(/\/$/, '');
                    return (childFsPath.startsWith(parentFsPath) &&
                        (0, strings_js_1.count)(childFsPath, '/') === (0, strings_js_1.count)(parentFsPath, '/') + 1);
                });
                return (0, workbenchTestServices_js_1.createFileStat)(resource, undefined, undefined, undefined, undefined, children);
            },
            async realpath(resource) {
                if (resource.path.includes('symlink-file')) {
                    return resource.with({ path: '/target/actual-file.txt' });
                }
                else if (resource.path.includes('symlink-folder')) {
                    return resource.with({ path: '/target/actual-folder' });
                }
                return undefined;
            }
        });
        terminalCompletionService = store.add(instantiationService.createInstance(terminalCompletionService_js_1.TerminalCompletionService));
        terminalCompletionService.processEnv = testEnv;
        validResources = [];
        childResources = [];
        capabilities = store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore());
    });
    suite('resolveResources should return undefined', () => {
        test('if neither showFiles nor showDirectories are true', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ', 3, provider, capabilities);
            (0, assert_1.default)(!result);
        });
    });
    suite('resolveResources should return folder completions', () => {
        setup(() => {
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true, isFile: false },
                { resource: uri_js_1.URI.parse('file:///test/file1.txt'), isDirectory: false, isFile: true },
            ];
        });
        test('| should return root-level completions', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, '', 1, provider, capabilities);
            assertCompletions(result, [
                { label: '.', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: '../', detail: '/' },
                standardTildeItem,
            ], { replacementRange: [1, 1] });
        });
        test('./| should return folder completions', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, './', 3, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './../', detail: '/' },
            ], { replacementRange: [1, 3] });
        });
        test('cd ./| should return folder completions', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ./', 5, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './../', detail: '/' },
            ], { replacementRange: [3, 5] });
        });
        test('cd ./f| should return folder completions', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ./f', 6, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './../', detail: '/' },
            ], { replacementRange: [3, 6] });
        });
    });
    suite('resolveResources should handle file and folder completion requests correctly', () => {
        setup(() => {
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/.hiddenFile'), isFile: true },
                { resource: uri_js_1.URI.parse('file:///test/.hiddenFolder/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/file1.txt'), isFile: true },
            ];
        });
        test('./| should handle hidden files and folders', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, './', 2, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './.hiddenFile', detail: '/test/.hiddenFile', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                { label: './.hiddenFolder/', detail: '/test/.hiddenFolder/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './file1.txt', detail: '/test/file1.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                { label: './../', detail: '/' },
            ], { replacementRange: [0, 2] });
        });
        test('./h| should handle hidden files and folders', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, './h', 3, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './.hiddenFile', detail: '/test/.hiddenFile', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                { label: './.hiddenFolder/', detail: '/test/.hiddenFolder/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './file1.txt', detail: '/test/file1.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                { label: './../', detail: '/' },
            ], { replacementRange: [0, 3] });
        });
    });
    suite('~ -> $HOME', () => {
        let resourceOptions;
        let shellEnvDetection;
        setup(() => {
            shellEnvDetection = store.add(new shellEnvDetectionCapability_js_1.ShellEnvDetectionCapability());
            shellEnvDetection.setEnvironment({
                HOME: '/home',
                USERPROFILE: '/home'
            }, true);
            capabilities.add(capabilities_js_1.TerminalCapability.ShellEnvDetection, shellEnvDetection);
            resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test/folder1'), // Updated to reflect home directory
                showFiles: true,
                showDirectories: true,
                pathSeparator
            };
            validResources = [
                uri_js_1.URI.parse('file:///test'),
                uri_js_1.URI.parse('file:///test/folder1'),
                uri_js_1.URI.parse('file:///home'),
                uri_js_1.URI.parse('file:///home/vscode'),
                uri_js_1.URI.parse('file:///home/vscode/foo'),
                uri_js_1.URI.parse('file:///home/vscode/bar.txt'),
            ];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///home/vscode'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///home/vscode/foo'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///home/vscode/bar.txt'), isFile: true },
            ];
        });
        test('~| should return completion for ~', async () => {
            assertPartialCompletionsExist(await terminalCompletionService.resolveResources(resourceOptions, '~', 1, provider, capabilities), [
                { label: '~', detail: '/home/' },
            ], { replacementRange: [0, 1] });
        });
        test('~/| should return folder completions relative to $HOME', async () => {
            assertCompletions(await terminalCompletionService.resolveResources(resourceOptions, '~/', 2, provider, capabilities), [
                { label: '~/', detail: '/home/' },
                { label: '~/vscode/', detail: '/home/vscode/' },
            ], { replacementRange: [0, 2] });
        });
        test('~/vscode/| should return folder completions relative to $HOME/vscode', async () => {
            assertCompletions(await terminalCompletionService.resolveResources(resourceOptions, '~/vscode/', 9, provider, capabilities), [
                { label: '~/vscode/', detail: '/home/vscode/' },
                { label: '~/vscode/foo/', detail: '/home/vscode/foo/' },
                { label: '~/vscode/bar.txt', detail: '/home/vscode/bar.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
            ], { replacementRange: [0, 9] });
        });
    });
    suite('resolveResources edge cases and advanced scenarios', () => {
        setup(() => {
            validResources = [];
            childResources = [];
        });
        if (platform_js_1.isWindows) {
            test('C:/Foo/| absolute paths on Windows', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///C:'),
                    showDirectories: true,
                    pathSeparator
                };
                validResources = [uri_js_1.URI.parse('file:///C:/Foo')];
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///C:/Foo/Bar'), isDirectory: true, isFile: false },
                    { resource: uri_js_1.URI.parse('file:///C:/Foo/Baz.txt'), isDirectory: false, isFile: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, 'C:/Foo/', 7, provider, capabilities);
                assertCompletions(result, [
                    { label: 'C:/Foo/', detail: 'C:/Foo/' },
                    { label: 'C:/Foo/Bar/', detail: 'C:/Foo/Bar/' },
                ], { replacementRange: [0, 7] });
            });
            test('c:/foo/| case insensitivity on Windows', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///c:'),
                    showDirectories: true,
                    pathSeparator
                };
                validResources = [uri_js_1.URI.parse('file:///c:/foo')];
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///c:/foo/Bar'), isDirectory: true, isFile: false }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, 'c:/foo/', 7, provider, capabilities);
                assertCompletions(result, [
                    // Note that the detail is normalizes drive letters to capital case intentionally
                    { label: 'c:/foo/', detail: 'C:/foo/' },
                    { label: 'c:/foo/Bar/', detail: 'C:/foo/Bar/' },
                ], { replacementRange: [0, 7] });
            });
        }
        else {
            test('/foo/| absolute paths NOT on Windows', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///'),
                    showDirectories: true,
                    pathSeparator
                };
                validResources = [uri_js_1.URI.parse('file:///foo')];
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///foo/Bar'), isDirectory: true, isFile: false },
                    { resource: uri_js_1.URI.parse('file:///foo/Baz.txt'), isDirectory: false, isFile: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, '/foo/', 5, provider, capabilities);
                assertCompletions(result, [
                    { label: '/foo/', detail: '/foo/' },
                    { label: '/foo/Bar/', detail: '/foo/Bar/' },
                ], { replacementRange: [0, 5] });
            });
        }
        if (platform_js_1.isWindows) {
            test('.\\folder | Case insensitivity should resolve correctly on Windows', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///C:/test'),
                    showDirectories: true,
                    pathSeparator: '\\'
                };
                validResources = [uri_js_1.URI.parse('file:///C:/test')];
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///C:/test/FolderA/'), isDirectory: true },
                    { resource: uri_js_1.URI.parse('file:///C:/test/anotherFolder/'), isDirectory: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, '.\\folder', 8, provider, capabilities);
                assertCompletions(result, [
                    { label: '.\\', detail: 'C:\\test\\' },
                    { label: '.\\FolderA\\', detail: 'C:\\test\\FolderA\\' },
                    { label: '.\\anotherFolder\\', detail: 'C:\\test\\anotherFolder\\' },
                    { label: '.\\..\\', detail: 'C:\\' },
                ], { replacementRange: [0, 8] });
            });
        }
        else {
            test('./folder | Case sensitivity should resolve correctly on Mac/Unix', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///test'),
                    showDirectories: true,
                    pathSeparator: '/'
                };
                validResources = [uri_js_1.URI.parse('file:///test')];
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///test/FolderA/'), isDirectory: true },
                    { resource: uri_js_1.URI.parse('file:///test/foldera/'), isDirectory: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, './folder', 8, provider, capabilities);
                assertCompletions(result, [
                    { label: './', detail: '/test/' },
                    { label: './FolderA/', detail: '/test/FolderA/' },
                    { label: './foldera/', detail: '/test/foldera/' },
                    { label: './../', detail: '/' }
                ], { replacementRange: [0, 8] });
            });
        }
        test('| Empty input should resolve to current directory', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder2/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, '', 0, provider, capabilities);
            assertCompletions(result, [
                { label: '.', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './folder2/', detail: '/test/folder2/' },
                { label: '../', detail: '/' },
                standardTildeItem,
            ], { replacementRange: [0, 0] });
        });
        test('should ignore environment variable setting prefixes', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder2/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'FOO=./', 2, provider, capabilities);
            // Must not include FOO= prefix in completions
            assertCompletions(result, [
                { label: '.', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './folder2/', detail: '/test/folder2/' },
                { label: '../', detail: '/' },
                standardTildeItem,
            ], { replacementRange: [0, 2] });
        });
        test('should not return completions when relative folder prefix does not exist', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/src/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/vs/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, 's/', 2, provider, capabilities);
            assert_1.default.strictEqual(result, undefined);
        });
        test('./| should handle large directories with many results gracefully', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = Array.from({ length: 1000 }, (_, i) => ({
                resource: uri_js_1.URI.parse(`file:///test/folder${i}/`),
                isDirectory: true
            }));
            const result = await terminalCompletionService.resolveResources(resourceOptions, './', 2, provider, capabilities);
            (0, assert_1.default)(result);
            // includes the 1000 folders + ./ and ./../
            assert_1.default.strictEqual(result?.length, 1002);
            assert_1.default.strictEqual(result[0].label, `.${pathSeparator}`);
            assert_1.default.strictEqual(result.at(-1)?.label, `.${pathSeparator}..${pathSeparator}`);
        });
        test('./folder| should include current folder with trailing / is missing', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder2/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, './folder1', 10, provider, capabilities);
            assertCompletions(result, [
                { label: './', detail: '/test/' },
                { label: './folder1/', detail: '/test/folder1/' },
                { label: './folder2/', detail: '/test/folder2/' },
                { label: './../', detail: '/' }
            ], { replacementRange: [1, 10] });
        });
        test('should resolve nested folder when name matches cwd basename', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [
                uri_js_1.URI.parse('file:///test'),
                uri_js_1.URI.parse('file:///test/test'),
            ];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/test/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/test/inner/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'test/', 5, provider, capabilities);
            assertCompletions(result, [
                { label: './test/', detail: '/test/test/' },
                { label: './test/inner/', detail: '/test/test/inner/' },
                { label: './test/../', detail: '/' }
            ], { replacementRange: [0, 5] });
        });
        test('test/| should normalize current and parent folders', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                pathSeparator
            };
            validResources = [
                uri_js_1.URI.parse('file:///test'),
                uri_js_1.URI.parse('file:///test/folder1'),
                uri_js_1.URI.parse('file:///test/folder2')
            ];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder2/'), isDirectory: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, './test/', 7, provider, capabilities);
            assertCompletions(result, [
                { label: './test/', detail: '/test/' },
                { label: './test/folder1/', detail: '/test/folder1/' },
                { label: './test/folder2/', detail: '/test/folder2/' },
                { label: './test/../', detail: '/' }
            ], { replacementRange: [0, 7] });
        });
    });
    suite('cdpath', () => {
        let shellEnvDetection;
        setup(() => {
            validResources = [
                uri_js_1.URI.parse('file:///test'),
                uri_js_1.URI.parse('file:///cdpath_value')
            ];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///cdpath_value/folder1/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///cdpath_value/file1.txt'), isFile: true },
            ];
            shellEnvDetection = store.add(new shellEnvDetectionCapability_js_1.ShellEnvDetectionCapability());
            shellEnvDetection.setEnvironment({ CDPATH: '/cdpath_value' }, true);
            capabilities.add(capabilities_js_1.TerminalCapability.ShellEnvDetection, shellEnvDetection);
        });
        test('cd | should show paths from $CDPATH (relative)', async () => {
            configurationService.setUserConfiguration('terminal.integrated.suggest.cdPath', 'relative');
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ', 3, provider, capabilities);
            assertPartialCompletionsExist(result, [
                { label: 'folder1', detail: 'CDPATH /cdpath_value/folder1/' },
            ], { replacementRange: [3, 3] });
        });
        test('cd | should show paths from $CDPATH (absolute)', async () => {
            configurationService.setUserConfiguration('terminal.integrated.suggest.cdPath', 'absolute');
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ', 3, provider, capabilities);
            assertPartialCompletionsExist(result, [
                { label: '/cdpath_value/folder1/', detail: 'CDPATH' },
            ], { replacementRange: [3, 3] });
        });
        test('cd | should support pulling from multiple paths in $CDPATH', async () => {
            configurationService.setUserConfiguration('terminal.integrated.suggest.cdPath', 'relative');
            const pathPrefix = platform_js_1.isWindows ? 'c:\\' : '/';
            const delimeter = platform_js_1.isWindows ? ';' : ':';
            const separator = platform_js_1.isWindows ? '\\' : '/';
            shellEnvDetection.setEnvironment({ CDPATH: `${pathPrefix}cdpath1_value${delimeter}${pathPrefix}cdpath2_value${separator}inner_dir` }, true);
            const uriPathPrefix = platform_js_1.isWindows ? 'file:///c:/' : 'file:///';
            validResources = [
                uri_js_1.URI.parse(`${uriPathPrefix}test`),
                uri_js_1.URI.parse(`${uriPathPrefix}cdpath1_value`),
                uri_js_1.URI.parse(`${uriPathPrefix}cdpath2_value`),
                uri_js_1.URI.parse(`${uriPathPrefix}cdpath2_value/inner_dir`)
            ];
            childResources = [
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath1_value/folder1/`), isDirectory: true },
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath1_value/folder2/`), isDirectory: true },
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath1_value/file1.txt`), isFile: true },
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath2_value/inner_dir/folder1/`), isDirectory: true },
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath2_value/inner_dir/folder2/`), isDirectory: true },
                { resource: uri_js_1.URI.parse(`${uriPathPrefix}cdpath2_value/inner_dir/file1.txt`), isFile: true },
            ];
            const resourceOptions = {
                cwd: uri_js_1.URI.parse(`${uriPathPrefix}test`),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            const result = await terminalCompletionService.resolveResources(resourceOptions, 'cd ', 3, provider, capabilities);
            const finalPrefix = platform_js_1.isWindows ? 'C:\\' : '/';
            assertPartialCompletionsExist(result, [
                { label: 'folder1', detail: `CDPATH ${finalPrefix}cdpath1_value/folder1/` },
                { label: 'folder2', detail: `CDPATH ${finalPrefix}cdpath1_value/folder2/` },
                { label: 'folder1', detail: `CDPATH ${finalPrefix}cdpath2_value/inner_dir/folder1/` },
                { label: 'folder2', detail: `CDPATH ${finalPrefix}cdpath2_value/inner_dir/folder2/` },
            ], { replacementRange: [3, 3] });
        });
    });
    if (platform_js_1.isWindows) {
        suite('gitbash', () => {
            test('should convert Git Bash absolute path to Windows absolute path', () => {
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.gitBashToWindowsPath)('/'), 'C:\\');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.gitBashToWindowsPath)('/c/'), 'C:\\');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.gitBashToWindowsPath)('/c/Users/foo'), 'C:\\Users\\foo');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.gitBashToWindowsPath)('/d/bar'), 'D:\\bar');
            });
            test('should convert Windows absolute path to Git Bash absolute path', () => {
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.windowsToGitBashPath)('C:\\'), '/c/');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.windowsToGitBashPath)('C:\\Users\\foo'), '/c/Users/foo');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.windowsToGitBashPath)('D:\\bar'), '/d/bar');
                assert_1.default.strictEqual((0, terminalGitBashHelpers_js_1.windowsToGitBashPath)('E:\\some\\path'), '/e/some/path');
            });
            test('resolveResources with c:/ style absolute path for Git Bash', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.file('C:\\Users\\foo'),
                    showDirectories: true,
                    showFiles: true,
                    pathSeparator: '/'
                };
                validResources = [
                    uri_js_1.URI.file('C:\\Users\\foo'),
                    uri_js_1.URI.file('C:\\Users\\foo\\bar'),
                    uri_js_1.URI.file('C:\\Users\\foo\\baz.txt')
                ];
                childResources = [
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\bar'), isDirectory: true, isFile: false },
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\baz.txt'), isFile: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, 'C:/Users/foo/', 13, provider, capabilities, terminal_js_1.WindowsShellType.GitBash);
                assertCompletions(result, [
                    { label: 'C:/Users/foo/', detail: 'C:\\Users\\foo\\' },
                    { label: 'C:/Users/foo/bar/', detail: 'C:\\Users\\foo\\bar\\' },
                    { label: 'C:/Users/foo/baz.txt', detail: 'C:\\Users\\foo\\baz.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                ], { replacementRange: [0, 13] }, '/');
            });
            test('resolveResources with cwd as Windows path (relative)', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.file('C:\\Users\\foo'),
                    showDirectories: true,
                    showFiles: true,
                    pathSeparator: '/'
                };
                validResources = [
                    uri_js_1.URI.file('C:\\Users\\foo'),
                    uri_js_1.URI.file('C:\\Users\\foo\\bar'),
                    uri_js_1.URI.file('C:\\Users\\foo\\baz.txt')
                ];
                childResources = [
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\bar'), isDirectory: true },
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\baz.txt'), isFile: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, './', 2, provider, capabilities, terminal_js_1.WindowsShellType.GitBash);
                assertCompletions(result, [
                    { label: './', detail: 'C:\\Users\\foo\\' },
                    { label: './bar/', detail: 'C:\\Users\\foo\\bar\\' },
                    { label: './baz.txt', detail: 'C:\\Users\\foo\\baz.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                    { label: './../', detail: 'C:\\Users\\' }
                ], { replacementRange: [0, 2] }, '/');
            });
            test('resolveResources with cwd as Windows path (absolute)', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.file('C:\\Users\\foo'),
                    showDirectories: true,
                    showFiles: true,
                    pathSeparator: '/'
                };
                validResources = [
                    uri_js_1.URI.file('C:\\Users\\foo'),
                    uri_js_1.URI.file('C:\\Users\\foo\\bar'),
                    uri_js_1.URI.file('C:\\Users\\foo\\baz.txt')
                ];
                childResources = [
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\bar'), isDirectory: true },
                    { resource: uri_js_1.URI.file('C:\\Users\\foo\\baz.txt'), isFile: true }
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, '/c/Users/foo/', 13, provider, capabilities, terminal_js_1.WindowsShellType.GitBash);
                assertCompletions(result, [
                    { label: '/c/Users/foo/', detail: 'C:\\Users\\foo\\' },
                    { label: '/c/Users/foo/bar/', detail: 'C:\\Users\\foo\\bar\\' },
                    { label: '/c/Users/foo/baz.txt', detail: 'C:\\Users\\foo\\baz.txt', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                ], { replacementRange: [0, 13] }, '/');
            });
        });
    }
    if (!platform_js_1.isWindows) {
        suite('symlink support', () => {
            test('should include symlink target information in completions', async () => {
                const resourceOptions = {
                    cwd: uri_js_1.URI.parse('file:///test'),
                    pathSeparator,
                    showFiles: true,
                    showDirectories: true
                };
                validResources = [uri_js_1.URI.parse('file:///test')];
                // Create mock children including a symbolic link
                childResources = [
                    { resource: uri_js_1.URI.parse('file:///test/regular-file.txt'), isFile: true },
                    { resource: uri_js_1.URI.parse('file:///test/symlink-file'), isFile: true, isSymbolicLink: true },
                    { resource: uri_js_1.URI.parse('file:///test/symlink-folder'), isDirectory: true, isSymbolicLink: true },
                    { resource: uri_js_1.URI.parse('file:///test/regular-folder'), isDirectory: true },
                ];
                const result = await terminalCompletionService.resolveResources(resourceOptions, 'ls ', 3, provider, capabilities);
                // Find the symlink completion
                const symlinkFileCompletion = result?.find(c => c.label === './symlink-file');
                const symlinkFolderCompletion = result?.find(c => c.label === './symlink-folder/');
                assert_1.default.strictEqual(symlinkFileCompletion?.detail, '/test/symlink-file -> /target/actual-file.txt', 'Symlink file detail should match target');
                assert_1.default.strictEqual(symlinkFolderCompletion?.detail, '/test/symlink-folder -> /target/actual-folder', 'Symlink folder detail should match target');
            });
        });
    }
    suite('completion label escaping', () => {
        test('| should escape special characters in file/folder names for POSIX shells', async () => {
            const resourceOptions = {
                cwd: uri_js_1.URI.parse('file:///test'),
                showDirectories: true,
                showFiles: true,
                pathSeparator
            };
            validResources = [uri_js_1.URI.parse('file:///test')];
            childResources = [
                { resource: uri_js_1.URI.parse('file:///test/[folder1]/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/folder 2/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/!special$chars&/'), isDirectory: true },
                { resource: uri_js_1.URI.parse('file:///test/!special$chars2&'), isFile: true }
            ];
            const result = await terminalCompletionService.resolveResources(resourceOptions, '', 0, provider, capabilities);
            assertCompletions(result, [
                { label: '.', detail: '/test/' },
                { label: './[folder1]/', detail: '/test/\[folder1]\/' },
                { label: './folder\ 2/', detail: '/test/folder\ 2/' },
                { label: './\!special\$chars\&/', detail: '/test/\!special\$chars\&/' },
                { label: './\!special\$chars2\&', detail: '/test/\!special\$chars2\&', kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.File },
                { label: '../', detail: '/' },
                standardTildeItem,
            ], { replacementRange: [0, 0] });
        });
    });
    suite('Provider Configuration', () => {
        // Test class that extends TerminalCompletionService to access protected methods
        class TestTerminalCompletionService extends terminalCompletionService_js_1.TerminalCompletionService {
            getEnabledProviders(providers) {
                return super._getEnabledProviders(providers);
            }
        }
        let testTerminalCompletionService;
        setup(() => {
            testTerminalCompletionService = store.add(instantiationService.createInstance(TestTerminalCompletionService));
        });
        // Mock provider for testing
        function createMockProvider(id) {
            return {
                id,
                provideCompletions: async () => [{
                        label: `completion-from-${id}`,
                        kind: terminalCompletionItem_js_1.TerminalCompletionItemKind.Method,
                        replacementRange: [0, 0],
                        provider: id
                    }]
            };
        }
        test('should enable providers by default when no configuration exists', () => {
            const defaultProvider = createMockProvider('terminal-suggest');
            const newProvider = createMockProvider('new-extension-provider');
            const providers = [defaultProvider, newProvider];
            // Set empty configuration (no provider keys)
            configurationService.setUserConfiguration(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Providers, {});
            const result = testTerminalCompletionService.getEnabledProviders(providers);
            // Both providers should be enabled since they're not explicitly disabled
            assert_1.default.strictEqual(result.length, 2, 'Should enable both providers by default');
            assert_1.default.ok(result.includes(defaultProvider), 'Should include default provider');
            assert_1.default.ok(result.includes(newProvider), 'Should include new provider');
        });
        test('should disable providers when explicitly set to false', () => {
            const provider1 = createMockProvider('provider1');
            const provider2 = createMockProvider('provider2');
            const providers = [provider1, provider2];
            // Disable provider1, leave provider2 unconfigured
            configurationService.setUserConfiguration(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Providers, {
                'provider1': false
            });
            const result = testTerminalCompletionService.getEnabledProviders(providers);
            // Only provider2 should be enabled
            assert_1.default.strictEqual(result.length, 1, 'Should enable only one provider');
            assert_1.default.ok(result.includes(provider2), 'Should include unconfigured provider');
            assert_1.default.ok(!result.includes(provider1), 'Should not include disabled provider');
        });
        test('should enable providers when explicitly set to true', () => {
            const provider1 = createMockProvider('provider1');
            const provider2 = createMockProvider('provider2');
            const providers = [provider1, provider2];
            // Explicitly enable provider1, leave provider2 unconfigured
            configurationService.setUserConfiguration(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Providers, {
                'provider1': true
            });
            const result = testTerminalCompletionService.getEnabledProviders(providers);
            // Both providers should be enabled
            assert_1.default.strictEqual(result.length, 2, 'Should enable both providers');
            assert_1.default.ok(result.includes(provider1), 'Should include explicitly enabled provider');
            assert_1.default.ok(result.includes(provider2), 'Should include unconfigured provider');
        });
        test('should handle mixed configuration correctly', () => {
            const provider1 = createMockProvider('provider1');
            const provider2 = createMockProvider('provider2');
            const provider3 = createMockProvider('provider3');
            const providers = [provider1, provider2, provider3];
            // Mixed configuration: enable provider1, disable provider2, leave provider3 unconfigured
            configurationService.setUserConfiguration(terminalSuggestConfiguration_js_1.TerminalSuggestSettingId.Providers, {
                'provider1': true,
                'provider2': false
            });
            const result = testTerminalCompletionService.getEnabledProviders(providers);
            // provider1 and provider3 should be enabled, provider2 should be disabled
            assert_1.default.strictEqual(result.length, 2, 'Should enable two providers');
            assert_1.default.ok(result.includes(provider1), 'Should include explicitly enabled provider');
            assert_1.default.ok(result.includes(provider3), 'Should include unconfigured provider');
            assert_1.default.ok(!result.includes(provider2), 'Should not include disabled provider');
        });
    });
});
