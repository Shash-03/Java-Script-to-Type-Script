"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = require("assert");
const network_js_1 = require("../../../../../../base/common/network.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const fileService_js_1 = require("../../../../../../platform/files/common/fileService.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const quickInput_js_1 = require("../../../../../../platform/quickinput/common/quickInput.js");
const workspace_js_1 = require("../../../../../../platform/workspace/common/workspace.js");
const commandDetectionCapability_js_1 = require("../../../../../../platform/terminal/common/capabilities/commandDetectionCapability.js");
const links_js_1 = require("../../browser/links.js");
const terminalLinkOpeners_js_1 = require("../../browser/terminalLinkOpeners.js");
const capabilities_js_1 = require("../../../../../../platform/terminal/common/capabilities/capabilities.js");
const terminalCapabilityStore_js_1 = require("../../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const editorService_js_1 = require("../../../../../services/editor/common/editorService.js");
const environmentService_js_1 = require("../../../../../services/environment/common/environmentService.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const search_js_1 = require("../../../../../services/search/common/search.js");
const searchService_js_1 = require("../../../../../services/search/common/searchService.js");
const terminal_js_1 = require("../../../../../../platform/terminal/common/terminal.js");
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const terminalCommand_js_1 = require("../../../../../../platform/terminal/common/capabilities/commandDetection/terminalCommand.js");
const uuid_js_1 = require("../../../../../../base/common/uuid.js");
class TestCommandDetectionCapability extends commandDetectionCapability_js_1.CommandDetectionCapability {
    setCommands(commands) {
        this._commands = commands;
    }
}
class TestFileService extends fileService_js_1.FileService {
    constructor() {
        super(...arguments);
        this._files = '*';
    }
    async stat(resource) {
        if (this._files === '*' || this._files.some(e => e.toString() === resource.toString())) {
            return { isFile: true, isDirectory: false, isSymbolicLink: false };
        }
        throw new Error('ENOENT');
    }
    setFiles(files) {
        this._files = files;
    }
}
class TestSearchService extends searchService_js_1.SearchService {
    async fileSearch(query) {
        return this._searchResult;
    }
    setSearchResult(result) {
        this._searchResult = result;
    }
}
class TestTerminalSearchLinkOpener extends terminalLinkOpeners_js_1.TerminalSearchLinkOpener {
    setFileQueryBuilder(value) {
        this._fileQueryBuilder = value;
    }
}
suite('Workbench - TerminalLinkOpeners', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let fileService;
    let searchService;
    let activationResult;
    let xterm;
    setup(async () => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        fileService = store.add(new TestFileService(new log_js_1.NullLogService()));
        searchService = store.add(new TestSearchService(null, null, null, null, null, null, null));
        instantiationService.set(files_js_1.IFileService, fileService);
        instantiationService.set(log_js_1.ILogService, new log_js_1.NullLogService());
        instantiationService.set(search_js_1.ISearchService, searchService);
        instantiationService.set(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_1.TestContextService());
        instantiationService.stub(terminal_js_1.ITerminalLogService, new log_js_1.NullLogService());
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, {
            remoteAuthority: undefined
        });
        // Allow intercepting link activations
        activationResult = undefined;
        instantiationService.stub(quickInput_js_1.IQuickInputService, {
            quickAccess: {
                show(link) {
                    activationResult = { link, source: 'search' };
                }
            }
        });
        instantiationService.stub(editorService_js_1.IEditorService, {
            async openEditor(editor) {
                activationResult = {
                    source: 'editor',
                    link: editor.resource?.toString()
                };
                // Only assert on selection if it's not the default value
                if (editor.options?.selection && (editor.options.selection.startColumn !== 1 || editor.options.selection.startLineNumber !== 1)) {
                    activationResult.selection = editor.options.selection;
                }
            }
        });
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(new TerminalCtor({ allowProposedApi: true }));
    });
    suite('TerminalSearchLinkOpener', () => {
        let opener;
        let capabilities;
        let commandDetection;
        let localFileOpener;
        setup(() => {
            capabilities = store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore());
            commandDetection = store.add(instantiationService.createInstance(TestCommandDetectionCapability, xterm));
            capabilities.add(capabilities_js_1.TerminalCapability.CommandDetection, commandDetection);
        });
        test('should open single exact match against cwd when searching if it exists when command detection cwd is available', async () => {
            localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
            const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
            opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/initial/cwd', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            // Set a fake detected command starting as line 0 to establish the cwd
            commandDetection.setCommands([new terminalCommand_js_1.TerminalCommand(xterm, {
                    command: '',
                    commandLineConfidence: 'low',
                    exitCode: 0,
                    commandStartLineContent: '',
                    markProperties: {},
                    isTrusted: true,
                    cwd: '/initial/cwd',
                    timestamp: 0,
                    duration: 0,
                    executedX: undefined,
                    startX: undefined,
                    // eslint-disable-next-line local/code-no-any-casts
                    marker: {
                        line: 0
                    },
                    id: (0, uuid_js_1.generateUuid)()
                })]);
            fileService.setFiles([
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/bar.txt' })
            ]);
            await opener.open({
                text: 'foo/bar.txt',
                bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                type: links_js_1.TerminalBuiltinLinkType.Search
            });
            (0, assert_1.deepStrictEqual)(activationResult, {
                link: 'file:///initial/cwd/foo/bar.txt',
                source: 'editor'
            });
        });
        test('should open single exact match against cwd for paths containing a separator when searching if it exists, even when command detection isn\'t available', async () => {
            localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
            const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
            opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/initial/cwd', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            fileService.setFiles([
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/bar.txt' })
            ]);
            await opener.open({
                text: 'foo/bar.txt',
                bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                type: links_js_1.TerminalBuiltinLinkType.Search
            });
            (0, assert_1.deepStrictEqual)(activationResult, {
                link: 'file:///initial/cwd/foo/bar.txt',
                source: 'editor'
            });
        });
        test('should open single exact match against any folder for paths not containing a separator when there is a single search result, even when command detection isn\'t available', async () => {
            localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
            const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
            opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/initial/cwd', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            capabilities.remove(capabilities_js_1.TerminalCapability.CommandDetection);
            opener.setFileQueryBuilder({ file: () => null });
            fileService.setFiles([
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/baz.txt' })
            ]);
            searchService.setSearchResult({
                messages: [],
                results: [
                    { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }) }
                ]
            });
            await opener.open({
                text: 'bar.txt',
                bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                type: links_js_1.TerminalBuiltinLinkType.Search
            });
            (0, assert_1.deepStrictEqual)(activationResult, {
                link: 'file:///initial/cwd/foo/bar.txt',
                source: 'editor'
            });
        });
        test('should open single exact match against any folder for paths not containing a separator when there are multiple search results, even when command detection isn\'t available', async () => {
            localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
            const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
            opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/initial/cwd', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            capabilities.remove(capabilities_js_1.TerminalCapability.CommandDetection);
            opener.setFileQueryBuilder({ file: () => null });
            fileService.setFiles([
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.test.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/bar.test.txt' })
            ]);
            searchService.setSearchResult({
                messages: [],
                results: [
                    { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }) },
                    { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.test.txt' }) },
                    { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/bar.test.txt' }) }
                ]
            });
            await opener.open({
                text: 'bar.txt',
                bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                type: links_js_1.TerminalBuiltinLinkType.Search
            });
            (0, assert_1.deepStrictEqual)(activationResult, {
                link: 'file:///initial/cwd/foo/bar.txt',
                source: 'editor'
            });
        });
        test('should not open single exact match for paths not containing a when command detection isn\'t available', async () => {
            localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
            const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
            opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/initial/cwd', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            fileService.setFiles([
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo/bar.txt' }),
                uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/initial/cwd/foo2/bar.txt' })
            ]);
            await opener.open({
                text: 'bar.txt',
                bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                type: links_js_1.TerminalBuiltinLinkType.Search
            });
            (0, assert_1.deepStrictEqual)(activationResult, {
                link: 'bar.txt',
                source: 'search'
            });
        });
        suite('macOS/Linux', () => {
            setup(() => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
            });
            test('should apply the cwd to the link only when the file exists and cwdDetection is enabled', async () => {
                const cwd = '/Users/home/folder';
                const absoluteFile = '/Users/home/folder/file.txt';
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: absoluteFile }),
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/Users/home/folder/other/file.txt' })
                ]);
                // Set a fake detected command starting as line 0 to establish the cwd
                commandDetection.setCommands([new terminalCommand_js_1.TerminalCommand(xterm, {
                        command: '',
                        commandLineConfidence: 'low',
                        isTrusted: true,
                        cwd,
                        timestamp: 0,
                        duration: 0,
                        executedX: undefined,
                        startX: undefined,
                        // eslint-disable-next-line local/code-no-any-casts
                        marker: {
                            line: 0
                        },
                        exitCode: 0,
                        commandStartLineContent: '',
                        markProperties: {},
                        id: (0, uuid_js_1.generateUuid)()
                    })]);
                await opener.open({
                    text: 'file.txt',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///Users/home/folder/file.txt',
                    source: 'editor'
                });
                // Clear detected commands and ensure the same request results in a search since there are 2 matches
                commandDetection.setCommands([]);
                opener.setFileQueryBuilder({ file: () => null });
                searchService.setSearchResult({
                    messages: [],
                    results: [
                        { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'file:///Users/home/folder/file.txt' }) },
                        { resource: uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'file:///Users/home/folder/other/file.txt' }) }
                    ]
                });
                await opener.open({
                    text: 'file.txt',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file.txt',
                    source: 'search'
                });
            });
            test('should extract column and/or line numbers from links in a workspace containing spaces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/space folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/space folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract column and/or line numbers from links and remove trailing periods', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                });
                await opener.open({
                    text: './foo/bar.txt:10:5.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract column and/or line numbers from links and remove grepped lines', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            // Test for https://github.com/microsoft/vscode/pull/200919#discussion_r1428124196
            test('should extract column and/or line numbers from links and remove grepped lines incl singular spaces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract line numbers from links and remove ruby stack traces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/folder/foo/bar.rb' })
                ]);
                await opener.open({
                    text: './foo/bar.rb:30:in `<main>`',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/foo/bar.rb',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 30,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should not misinterpret ISO 8601 timestamps as line:column numbers', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Linux);
                // Intentionally not set the file so it does not get picked up as localFile.
                fileService.setFiles([]);
                await opener.open({
                    text: 'test-2025-04-28T11:03:09+02:00.log',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 34, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'test-2025-04-28T11:03:09+02:00.log',
                    source: 'search'
                });
                await opener.open({
                    text: './test-2025-04-28T11:03:09+02:00.log',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 36, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'test-2025-04-28T11:03:09+02:00.log',
                    source: 'search'
                });
                // Test when file exists, and there are preceding arguments
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: '/folder/test-2025-04-28T14:30:00+02:00.log' })
                ]);
                await opener.open({
                    text: './test-2025-04-28T14:30:00+02:00.log',
                    bufferRange: { start: { x: 10, y: 1 }, end: { x: 45, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.LocalFile
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///folder/test-2025-04-28T14%3A30%3A00%2B02%3A00.log',
                    source: 'editor'
                });
            });
        });
        suite('Windows', () => {
            setup(() => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, '', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
            });
            test('should apply the cwd to the link only when the file exists and cwdDetection is enabled', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:\\Users', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                const cwd = 'c:\\Users\\home\\folder';
                const absoluteFile = 'c:\\Users\\home\\folder\\file.txt';
                fileService.setFiles([
                    uri_js_1.URI.file('/c:/Users/home/folder/file.txt')
                ]);
                // Set a fake detected command starting as line 0 to establish the cwd
                commandDetection.setCommands([new terminalCommand_js_1.TerminalCommand(xterm, {
                        exitCode: 0,
                        commandStartLineContent: '',
                        markProperties: {},
                        command: '',
                        commandLineConfidence: 'low',
                        isTrusted: true,
                        cwd,
                        executedX: undefined,
                        startX: undefined,
                        timestamp: 0,
                        duration: 0,
                        // eslint-disable-next-line local/code-no-any-casts
                        marker: {
                            line: 0
                        },
                        id: (0, uuid_js_1.generateUuid)()
                    })]);
                await opener.open({
                    text: 'file.txt',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/Users/home/folder/file.txt',
                    source: 'editor'
                });
                // Clear detected commands and ensure the same request results in a search
                commandDetection.setCommands([]);
                opener.setFileQueryBuilder({ file: () => null });
                searchService.setSearchResult({
                    messages: [],
                    results: [
                        { resource: uri_js_1.URI.file(absoluteFile) },
                        { resource: uri_js_1.URI.file('/c:/Users/home/folder/other/file.txt') }
                    ]
                });
                await opener.open({
                    text: 'file.txt',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file.txt',
                    source: 'search'
                });
            });
            test('should extract column and/or line numbers from links in a workspace containing spaces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/space folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/space folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10:5',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/space%20folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract column and/or line numbers from links and remove trailing periods', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                });
                await opener.open({
                    text: './foo/bar.txt:10:5.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:2:5.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 2,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:2.',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 2,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract column and/or line numbers from links and remove grepped lines', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10:5:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10:import { ILoveVSCode } from \'./foo/bar.ts\';',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            // Test for https://github.com/microsoft/vscode/pull/200919#discussion_r1428124196
            test('should extract column and/or line numbers from links and remove grepped lines incl singular spaces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/folder/foo/bar.txt' })
                ]);
                await opener.open({
                    text: './foo/bar.txt:10:5: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: './foo/bar.txt:10: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10:5: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 5,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.txt:10: ',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.txt',
                    source: 'editor',
                    selection: {
                        startColumn: 1,
                        startLineNumber: 10,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should extract line numbers from links and remove ruby stack traces', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/folder/foo/bar.rb' })
                ]);
                await opener.open({
                    text: './foo/bar.rb:30:in `<main>`',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.rb',
                    source: 'editor',
                    selection: {
                        startColumn: 1, // Since Ruby doesn't appear to put columns in stack traces, this should be 1
                        startLineNumber: 30,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
                await opener.open({
                    text: '.\\foo\\bar.rb:30:in `<main>`',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 8, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/foo/bar.rb',
                    source: 'editor',
                    selection: {
                        startColumn: 1, // Since Ruby doesn't appear to put columns in stack traces, this should be 1
                        startLineNumber: 30,
                        endColumn: undefined,
                        endLineNumber: undefined
                    },
                });
            });
            test('should not misinterpret ISO 8601 timestamps as line:column numbers', async () => {
                localFileOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFileLinkOpener);
                const localFolderOpener = instantiationService.createInstance(terminalLinkOpeners_js_1.TerminalLocalFolderInWorkspaceLinkOpener);
                opener = instantiationService.createInstance(TestTerminalSearchLinkOpener, capabilities, 'c:/folder', localFileOpener, localFolderOpener, () => platform_js_1.OperatingSystem.Windows);
                // Intentionally not set the file so it does not get picked up as localFile.
                fileService.setFiles([]);
                await opener.open({
                    text: 'test-2025-04-28T11:03:09+02:00.log',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 34, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'test-2025-04-28T11:03:09+02:00.log',
                    source: 'search'
                });
                await opener.open({
                    text: '.\\test-2025-04-28T11:03:09+02:00.log',
                    bufferRange: { start: { x: 1, y: 1 }, end: { x: 36, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.Search
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'test-2025-04-28T11:03:09+02:00.log',
                    source: 'search'
                });
                // Test when file exists, and there are preceding arguments
                fileService.setFiles([
                    uri_js_1.URI.from({ scheme: network_js_1.Schemas.file, path: 'c:/folder/test-2025-04-28T14:30:00+02:00.log' })
                ]);
                await opener.open({
                    text: '.\\test-2025-04-28T14:30:00+02:00.log',
                    bufferRange: { start: { x: 10, y: 1 }, end: { x: 45, y: 1 } },
                    type: links_js_1.TerminalBuiltinLinkType.LocalFile
                });
                (0, assert_1.deepStrictEqual)(activationResult, {
                    link: 'file:///c%3A/folder/test-2025-04-28T14%3A30%3A00%2B02%3A00.log',
                    source: 'editor'
                });
            });
        });
    });
});
