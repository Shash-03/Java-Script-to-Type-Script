"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const platform_js_1 = require("../../../../../../base/common/platform.js");
const strings_js_1 = require("../../../../../../base/common/strings.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const links_js_1 = require("../../browser/links.js");
const terminalLocalLinkDetector_js_1 = require("../../browser/terminalLocalLinkDetector.js");
const terminalCapabilityStore_js_1 = require("../../../../../../platform/terminal/common/capabilities/terminalCapabilityStore.js");
const linkTestUtils_js_1 = require("./linkTestUtils.js");
const async_js_1 = require("../../../../../../base/common/async.js");
const assert_1 = require("assert");
const terminalLinkResolver_js_1 = require("../../browser/terminalLinkResolver.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const terminal_js_1 = require("../../../../../../platform/terminal/common/terminal.js");
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const workspace_js_1 = require("../../../../../../platform/workspace/common/workspace.js");
const uriIdentity_js_1 = require("../../../../../../platform/uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../../../../../platform/uriIdentity/common/uriIdentityService.js");
const fileService_js_1 = require("../../../../../../platform/files/common/fileService.js");
const types_js_1 = require("../../../../../../base/common/types.js");
const unixLinks = [
    // Absolute
    '/foo',
    '/foo/bar',
    '/foo/[bar]',
    '/foo/[bar].baz',
    '/foo/[bar]/baz',
    '/foo/bar+more',
    // URI file://
    { link: 'file:///foo', resource: uri_js_1.URI.file('/foo') },
    { link: 'file:///foo/bar', resource: uri_js_1.URI.file('/foo/bar') },
    { link: 'file:///foo/bar%20baz', resource: uri_js_1.URI.file('/foo/bar baz') },
    // User home
    { link: '~/foo', resource: uri_js_1.URI.file('/home/foo') },
    // Relative
    { link: './foo', resource: uri_js_1.URI.file('/parent/cwd/foo') },
    { link: './$foo', resource: uri_js_1.URI.file('/parent/cwd/$foo') },
    { link: '../foo', resource: uri_js_1.URI.file('/parent/foo') },
    { link: 'foo/bar', resource: uri_js_1.URI.file('/parent/cwd/foo/bar') },
    { link: 'foo/bar+more', resource: uri_js_1.URI.file('/parent/cwd/foo/bar+more') },
];
const unixLinksWithIso = [
    // ISO 8601 timestamps - tested separately to avoid line/column suffix conflicts
    { link: './test-2025-04-28T11:03:09+02:00.log', resource: uri_js_1.URI.file('/parent/cwd/test-2025-04-28T11:03:09+02:00.log') },
];
const windowsLinks = [
    // Absolute
    'c:\\foo',
    { link: '\\\\?\\C:\\foo', resource: uri_js_1.URI.file('C:\\foo') },
    'c:/foo',
    'c:/foo/bar',
    'c:\\foo\\bar',
    'c:\\foo\\bar+more',
    'c:\\foo/bar\\baz',
    // URI file://
    { link: 'file:///c:/foo', resource: uri_js_1.URI.file('c:\\foo') },
    { link: 'file:///c:/foo/bar', resource: uri_js_1.URI.file('c:\\foo\\bar') },
    { link: 'file:///c:/foo/bar%20baz', resource: uri_js_1.URI.file('c:\\foo\\bar baz') },
    // User home
    { link: '~\\foo', resource: uri_js_1.URI.file('C:\\Home\\foo') },
    { link: '~/foo', resource: uri_js_1.URI.file('C:\\Home\\foo') },
    // Relative
    { link: '.\\foo', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo') },
    { link: './foo', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo') },
    { link: './$foo', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\$foo') },
    { link: '..\\foo', resource: uri_js_1.URI.file('C:\\Parent\\foo') },
    { link: 'foo/bar', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\bar') },
    { link: 'foo/bar', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\bar') },
    { link: 'foo/[bar]', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\[bar]') },
    { link: 'foo/[bar].baz', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\[bar].baz') },
    { link: 'foo/[bar]/baz', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\[bar]/baz') },
    { link: 'foo\\bar', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\bar') },
    { link: 'foo\\[bar].baz', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\[bar].baz') },
    { link: 'foo\\[bar]\\baz', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\[bar]\\baz') },
    { link: 'foo\\bar+more', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\bar+more') },
];
const windowsLinksWithIso = [
    // ISO 8601 timestamps - tested separately to avoid line/column suffix conflicts
    { link: '.\\test-2025-04-28T11:03:09+02:00.log', resource: uri_js_1.URI.file('C:\\Parent\\Cwd\\test-2025-04-28T11:03:09+02:00.log') },
];
const supportedLinkFormats = [
    { urlFormat: '{0}' },
    { urlFormat: '{0}" on line {1}', line: '5' },
    { urlFormat: '{0}" on line {1}, column {2}', line: '5', column: '3' },
    { urlFormat: '{0}":line {1}', line: '5' },
    { urlFormat: '{0}":line {1}, column {2}', line: '5', column: '3' },
    { urlFormat: '{0}": line {1}', line: '5' },
    { urlFormat: '{0}": line {1}, col {2}', line: '5', column: '3' },
    { urlFormat: '{0}({1})', line: '5' },
    { urlFormat: '{0} ({1})', line: '5' },
    { urlFormat: '{0}, {1}', line: '5' },
    { urlFormat: '{0}({1},{2})', line: '5', column: '3' },
    { urlFormat: '{0} ({1},{2})', line: '5', column: '3' },
    { urlFormat: '{0}: ({1},{2})', line: '5', column: '3' },
    { urlFormat: '{0}({1}, {2})', line: '5', column: '3' },
    { urlFormat: '{0} ({1}, {2})', line: '5', column: '3' },
    { urlFormat: '{0}: ({1}, {2})', line: '5', column: '3' },
    { urlFormat: '{0}({1}:{2})', line: '5', column: '3' },
    { urlFormat: '{0} ({1}:{2})', line: '5', column: '3' },
    { urlFormat: '{0}:{1}', line: '5' },
    { urlFormat: '{0}:{1}:{2}', line: '5', column: '3' },
    { urlFormat: '{0} {1}:{2}', line: '5', column: '3' },
    { urlFormat: '{0}[{1}]', line: '5' },
    { urlFormat: '{0} [{1}]', line: '5' },
    { urlFormat: '{0}[{1},{2}]', line: '5', column: '3' },
    { urlFormat: '{0} [{1},{2}]', line: '5', column: '3' },
    { urlFormat: '{0}: [{1},{2}]', line: '5', column: '3' },
    { urlFormat: '{0}[{1}, {2}]', line: '5', column: '3' },
    { urlFormat: '{0} [{1}, {2}]', line: '5', column: '3' },
    { urlFormat: '{0}: [{1}, {2}]', line: '5', column: '3' },
    { urlFormat: '{0}[{1}:{2}]', line: '5', column: '3' },
    { urlFormat: '{0} [{1}:{2}]', line: '5', column: '3' },
    { urlFormat: '{0}",{1}', line: '5' },
    { urlFormat: '{0}\',{1}', line: '5' },
    { urlFormat: '{0}#{1}', line: '5' },
    { urlFormat: '{0}#{1}:{2}', line: '5', column: '5' }
];
const windowsFallbackLinks = [
    'C:\\foo bar',
    'C:\\foo bar\\baz',
    'C:\\foo\\bar baz',
    'C:\\foo/bar baz'
];
const supportedFallbackLinkFormats = [
    // Python style error: File "<path>", line <line>
    { urlFormat: 'File "{0}"', linkCellStartOffset: 5 },
    { urlFormat: 'File "{0}", line {1}', line: '5', linkCellStartOffset: 5 },
    // Unknown tool #200166: FILE  <path>:<line>:<col>
    { urlFormat: ' FILE  {0}', linkCellStartOffset: 7 },
    { urlFormat: ' FILE  {0}:{1}', line: '5', linkCellStartOffset: 7 },
    { urlFormat: ' FILE  {0}:{1}:{2}', line: '5', column: '3', linkCellStartOffset: 7 },
    // Some C++ compile error formats
    { urlFormat: '{0}({1}) :', line: '5', linkCellEndOffset: -2 },
    { urlFormat: '{0}({1},{2}) :', line: '5', column: '3', linkCellEndOffset: -2 },
    { urlFormat: '{0}({1}, {2}) :', line: '5', column: '3', linkCellEndOffset: -2 },
    { urlFormat: '{0}({1}):', line: '5', linkCellEndOffset: -1 },
    { urlFormat: '{0}({1},{2}):', line: '5', column: '3', linkCellEndOffset: -1 },
    { urlFormat: '{0}({1}, {2}):', line: '5', column: '3', linkCellEndOffset: -1 },
    { urlFormat: '{0}:{1} :', line: '5', linkCellEndOffset: -2 },
    { urlFormat: '{0}:{1}:{2} :', line: '5', column: '3', linkCellEndOffset: -2 },
    { urlFormat: '{0}:{1}:', line: '5', linkCellEndOffset: -1 },
    { urlFormat: '{0}:{1}:{2}:', line: '5', column: '3', linkCellEndOffset: -1 },
    // PowerShell prompt
    { urlFormat: 'PS {0}>', linkCellStartOffset: 3, linkCellEndOffset: -1 },
    // Cmd prompt
    { urlFormat: '{0}>', linkCellEndOffset: -1 },
    // The whole line is the path
    { urlFormat: '{0}' },
];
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
suite('Workbench - TerminalLocalLinkDetector', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let configurationService;
    let fileService;
    let detector;
    let resolver;
    let xterm;
    let validResources;
    async function assertLinks(type, text, expected) {
        let to;
        const race = await Promise.race([
            (0, linkTestUtils_js_1.assertLinkHelper)(text, expected, detector, type).then(() => 'success'),
            (to = (0, async_js_1.timeout)(2)).then(() => 'timeout')
        ]);
        (0, assert_1.strictEqual)(race, 'success', `Awaiting link assertion for "${text}" timed out`);
        to.cancel();
    }
    async function assertLinksWithWrapped(link, resource) {
        const uri = resource ?? uri_js_1.URI.file(link);
        await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, link, [{ uri, range: [[1, 1], [link.length, 1]] }]);
        await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, ` ${link} `, [{ uri, range: [[2, 1], [link.length + 1, 1]] }]);
        await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `(${link})`, [{ uri, range: [[2, 1], [link.length + 1, 1]] }]);
        await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `[${link}]`, [{ uri, range: [[2, 1], [link.length + 1, 1]] }]);
    }
    setup(async () => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
        fileService = store.add(new TestFileService(new log_js_1.NullLogService()));
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        // Override the setFiles method to work with validResources for testing
        fileService.setFiles(validResources);
        instantiationService.set(files_js_1.IFileService, fileService);
        instantiationService.set(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_1.TestContextService());
        instantiationService.set(uriIdentity_js_1.IUriIdentityService, store.add(new uriIdentityService_js_1.UriIdentityService(fileService)));
        instantiationService.stub(terminal_js_1.ITerminalLogService, new log_js_1.NullLogService());
        resolver = instantiationService.createInstance(terminalLinkResolver_js_1.TerminalLinkResolver);
        validResources = [];
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = new TerminalCtor({ allowProposedApi: true, cols: 80, rows: 30 });
    });
    suite('platform independent', () => {
        setup(() => {
            detector = instantiationService.createInstance(terminalLocalLinkDetector_js_1.TerminalLocalLinkDetector, xterm, store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore()), {
                initialCwd: '/parent/cwd',
                os: platform_js_1.OperatingSystem.Linux,
                remoteAuthority: undefined,
                userHome: '/home',
                backend: undefined
            }, resolver);
        });
        test('should support multiple link results', async () => {
            validResources = [
                uri_js_1.URI.file('/parent/cwd/foo'),
                uri_js_1.URI.file('/parent/cwd/bar')
            ];
            fileService.setFiles(validResources);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, './foo ./bar', [
                { range: [[1, 1], [5, 1]], uri: uri_js_1.URI.file('/parent/cwd/foo') },
                { range: [[7, 1], [11, 1]], uri: uri_js_1.URI.file('/parent/cwd/bar') }
            ]);
        });
        test('should support trimming extra quotes', async () => {
            validResources = [uri_js_1.URI.file('/parent/cwd/foo')];
            fileService.setFiles(validResources);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, '"foo"" on line 5', [
                { range: [[1, 1], [16, 1]], uri: uri_js_1.URI.file('/parent/cwd/foo') }
            ]);
        });
        test('should support trimming extra square brackets', async () => {
            validResources = [uri_js_1.URI.file('/parent/cwd/foo')];
            fileService.setFiles(validResources);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, '"foo]" on line 5', [
                { range: [[1, 1], [16, 1]], uri: uri_js_1.URI.file('/parent/cwd/foo') }
            ]);
        });
        test('should support finding links after brackets', async () => {
            validResources = [uri_js_1.URI.file('/parent/cwd/foo')];
            fileService.setFiles(validResources);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, 'bar[foo:5', [
                { range: [[5, 1], [9, 1]], uri: uri_js_1.URI.file('/parent/cwd/foo') }
            ]);
        });
    });
    suite('macOS/Linux', () => {
        setup(() => {
            detector = instantiationService.createInstance(terminalLocalLinkDetector_js_1.TerminalLocalLinkDetector, xterm, store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore()), {
                initialCwd: '/parent/cwd',
                os: platform_js_1.OperatingSystem.Linux,
                remoteAuthority: undefined,
                userHome: '/home',
                backend: undefined
            }, resolver);
        });
        for (const l of unixLinks) {
            const baseLink = (0, types_js_1.isString)(l) ? l : l.link;
            const resource = (0, types_js_1.isString)(l) ? uri_js_1.URI.file(l) : l.resource;
            suite(`Link: ${baseLink}`, () => {
                for (let i = 0; i < supportedLinkFormats.length; i++) {
                    const linkFormat = supportedLinkFormats[i];
                    const formattedLink = (0, strings_js_1.format)(linkFormat.urlFormat, baseLink, linkFormat.line, linkFormat.column);
                    test(`should detect in "${formattedLink}"`, async () => {
                        validResources = [resource];
                        fileService.setFiles(validResources);
                        await assertLinksWithWrapped(formattedLink, resource);
                    });
                }
            });
        }
        test('Git diff links', async () => {
            validResources = [uri_js_1.URI.file('/parent/cwd/foo/bar')];
            fileService.setFiles(validResources);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `diff --git a/foo/bar b/foo/bar`, [
                { uri: validResources[0], range: [[14, 1], [20, 1]] },
                { uri: validResources[0], range: [[24, 1], [30, 1]] }
            ]);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `--- a/foo/bar`, [{ uri: validResources[0], range: [[7, 1], [13, 1]] }]);
            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `+++ b/foo/bar`, [{ uri: validResources[0], range: [[7, 1], [13, 1]] }]);
        });
        // Test ISO 8601 links separately with only base format to avoid suffix conflicts
        // Note: Only test plain format as colons are excluded path characters in the regex,
        // so wrapped contexts (spaces, parentheses, brackets) won't work
        for (const l of unixLinksWithIso) {
            const baseLink = typeof l === 'string' ? l : l.link;
            const resource = typeof l === 'string' ? uri_js_1.URI.file(l) : l.resource;
            test(`should detect ISO 8601 link: ${baseLink}`, async () => {
                validResources = [resource];
                fileService.setFiles(validResources);
                await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, baseLink, [{ uri: resource, range: [[1, 1], [baseLink.length, 1]] }]);
            });
        }
    });
    // Only test these when on Windows because there is special behavior around replacing separators
    // in URI that cannot be changed
    if (platform_js_1.isWindows) {
        suite('Windows', () => {
            const wslUnixToWindowsPathMap = new Map();
            setup(() => {
                detector = instantiationService.createInstance(terminalLocalLinkDetector_js_1.TerminalLocalLinkDetector, xterm, store.add(new terminalCapabilityStore_js_1.TerminalCapabilityStore()), {
                    initialCwd: 'C:\\Parent\\Cwd',
                    os: platform_js_1.OperatingSystem.Windows,
                    remoteAuthority: undefined,
                    userHome: 'C:\\Home',
                    backend: {
                        async getWslPath(original, direction) {
                            if (direction === 'unix-to-win') {
                                return wslUnixToWindowsPathMap.get(original) ?? original;
                            }
                            return original;
                        },
                    }
                }, resolver);
                wslUnixToWindowsPathMap.clear();
            });
            for (const l of windowsLinks) {
                const baseLink = (0, types_js_1.isString)(l) ? l : l.link;
                const resource = (0, types_js_1.isString)(l) ? uri_js_1.URI.file(l) : l.resource;
                suite(`Link "${baseLink}"`, () => {
                    for (let i = 0; i < supportedLinkFormats.length; i++) {
                        const linkFormat = supportedLinkFormats[i];
                        const formattedLink = (0, strings_js_1.format)(linkFormat.urlFormat, baseLink, linkFormat.line, linkFormat.column);
                        test(`should detect in "${formattedLink}"`, async () => {
                            validResources = [resource];
                            fileService.setFiles(validResources);
                            await assertLinksWithWrapped(formattedLink, resource);
                        });
                    }
                });
            }
            for (const l of windowsFallbackLinks) {
                const baseLink = (0, types_js_1.isString)(l) ? l : l.link;
                const resource = (0, types_js_1.isString)(l) ? uri_js_1.URI.file(l) : l.resource;
                suite(`Fallback link "${baseLink}"`, () => {
                    for (let i = 0; i < supportedFallbackLinkFormats.length; i++) {
                        const linkFormat = supportedFallbackLinkFormats[i];
                        const formattedLink = (0, strings_js_1.format)(linkFormat.urlFormat, baseLink, linkFormat.line, linkFormat.column);
                        const linkCellStartOffset = linkFormat.linkCellStartOffset ?? 0;
                        const linkCellEndOffset = linkFormat.linkCellEndOffset ?? 0;
                        test(`should detect in "${formattedLink}"`, async () => {
                            validResources = [resource];
                            fileService.setFiles(validResources);
                            await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, formattedLink, [{ uri: resource, range: [[1 + linkCellStartOffset, 1], [formattedLink.length + linkCellEndOffset, 1]] }]);
                        });
                    }
                });
            }
            test('Git diff links', async () => {
                const resource = uri_js_1.URI.file('C:\\Parent\\Cwd\\foo\\bar');
                validResources = [resource];
                fileService.setFiles(validResources);
                await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `diff --git a/foo/bar b/foo/bar`, [
                    { uri: resource, range: [[14, 1], [20, 1]] },
                    { uri: resource, range: [[24, 1], [30, 1]] }
                ]);
                await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `--- a/foo/bar`, [{ uri: resource, range: [[7, 1], [13, 1]] }]);
                await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, `+++ b/foo/bar`, [{ uri: resource, range: [[7, 1], [13, 1]] }]);
            });
            // Test ISO 8601 links separately with only base format to avoid suffix conflicts
            // Note: Only test plain format as colons are excluded path characters in the regex,
            // so wrapped contexts (spaces, parentheses, brackets) won't work
            for (const l of windowsLinksWithIso) {
                const baseLink = typeof l === 'string' ? l : l.link;
                const resource = typeof l === 'string' ? uri_js_1.URI.file(l) : l.resource;
                test(`should detect ISO 8601 link: ${baseLink}`, async () => {
                    validResources = [resource];
                    fileService.setFiles(validResources);
                    await assertLinks(links_js_1.TerminalBuiltinLinkType.LocalFile, baseLink, [{ uri: resource, range: [[1, 1], [baseLink.length, 1]] }]);
                });
            }
            suite('WSL', () => {
                test('Unix -> Windows /mnt/ style links', async () => {
                    wslUnixToWindowsPathMap.set('/mnt/c/foo/bar', 'C:\\foo\\bar');
                    validResources = [uri_js_1.URI.file('C:\\foo\\bar')];
                    fileService.setFiles(validResources);
                    await assertLinksWithWrapped('/mnt/c/foo/bar', validResources[0]);
                });
                test('Windows -> Unix \\\\wsl$\\ style links', async () => {
                    validResources = [uri_js_1.URI.file('\\\\wsl$\\Debian\\home\\foo\\bar')];
                    fileService.setFiles(validResources);
                    await assertLinksWithWrapped('\\\\wsl$\\Debian\\home\\foo\\bar');
                });
                test('Windows -> Unix \\\\wsl.localhost\\ style links', async () => {
                    validResources = [uri_js_1.URI.file('\\\\wsl.localhost\\Debian\\home\\foo\\bar')];
                    fileService.setFiles(validResources);
                    await assertLinksWithWrapped('\\\\wsl.localhost\\Debian\\home\\foo\\bar');
                });
            });
        });
    }
});
