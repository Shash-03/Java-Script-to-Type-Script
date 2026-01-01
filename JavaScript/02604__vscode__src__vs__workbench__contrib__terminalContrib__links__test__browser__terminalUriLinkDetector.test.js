"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const links_js_1 = require("../../browser/links.js");
const terminalLinkResolver_js_1 = require("../../browser/terminalLinkResolver.js");
const terminalUriLinkDetector_js_1 = require("../../browser/terminalUriLinkDetector.js");
const linkTestUtils_js_1 = require("./linkTestUtils.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const terminal_js_1 = require("../../../../../../platform/terminal/common/terminal.js");
suite('Workbench - TerminalUriLinkDetector', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let configurationService;
    let detector;
    let xterm;
    let validResources = [];
    let instantiationService;
    setup(async () => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        instantiationService.stub(files_js_1.IFileService, {
            async stat(resource) {
                if (!validResources.map(e => e.path).includes(resource.path)) {
                    throw new Error('Doesn\'t exist');
                }
                return (0, workbenchTestServices_js_1.createFileStat)(resource);
            }
        });
        instantiationService.stub(terminal_js_1.ITerminalLogService, new log_js_1.NullLogService());
        validResources = [];
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = new TerminalCtor({ allowProposedApi: true, cols: 80, rows: 30 });
        detector = instantiationService.createInstance(terminalUriLinkDetector_js_1.TerminalUriLinkDetector, xterm, {
            initialCwd: '/parent/cwd',
            os: platform_js_1.OperatingSystem.Linux,
            remoteAuthority: undefined,
            userHome: '/home',
            backend: undefined
        }, instantiationService.createInstance(terminalLinkResolver_js_1.TerminalLinkResolver));
    });
    teardown(() => {
        instantiationService.dispose();
    });
    async function assertLink(type, text, expected) {
        await (0, linkTestUtils_js_1.assertLinkHelper)(text, expected, detector, type);
    }
    const linkComputerCases = [
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = "http://foo.bar";', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = (http://foo.bar);', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = \'http://foo.bar\';', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x =  http://foo.bar ;', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = <http://foo.bar>;', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = {http://foo.bar};', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '(see http://foo.bar)', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '[see http://foo.bar]', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '{see http://foo.bar}', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '<see http://foo.bar>', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '<url>http://foo.bar</url>', [{ range: [[6, 1], [19, 1]], uri: uri_js_1.URI.parse('http://foo.bar') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '// Click here to learn more. https://go.microsoft.com/fwlink/?LinkID=513275&clcid=0x409', [{ range: [[30, 1], [7, 2]], uri: uri_js_1.URI.parse('https://go.microsoft.com/fwlink/?LinkID=513275&clcid=0x409') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '// Click here to learn more. https://msdn.microsoft.com/en-us/library/windows/desktop/aa365247(v=vs.85).aspx', [{ range: [[30, 1], [28, 2]], uri: uri_js_1.URI.parse('https://msdn.microsoft.com/en-us/library/windows/desktop/aa365247(v=vs.85).aspx') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '// https://github.com/projectkudu/kudu/blob/master/Kudu.Core/Scripts/selectNodeVersion.js', [{ range: [[4, 1], [9, 2]], uri: uri_js_1.URI.parse('https://github.com/projectkudu/kudu/blob/master/Kudu.Core/Scripts/selectNodeVersion.js') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '<!-- !!! Do not remove !!!   WebContentRef(link:https://go.microsoft.com/fwlink/?LinkId=166007, area:Admin, updated:2015, nextUpdate:2016, tags:SqlServer)   !!! Do not remove !!! -->', [{ range: [[49, 1], [14, 2]], uri: uri_js_1.URI.parse('https://go.microsoft.com/fwlink/?LinkId=166007') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'For instructions, see https://go.microsoft.com/fwlink/?LinkId=166007.</value>', [{ range: [[23, 1], [68, 1]], uri: uri_js_1.URI.parse('https://go.microsoft.com/fwlink/?LinkId=166007') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'For instructions, see https://msdn.microsoft.com/en-us/library/windows/desktop/aa365247(v=vs.85).aspx.</value>', [{ range: [[23, 1], [21, 2]], uri: uri_js_1.URI.parse('https://msdn.microsoft.com/en-us/library/windows/desktop/aa365247(v=vs.85).aspx') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'x = "https://en.wikipedia.org/wiki/Zürich";', [{ range: [[6, 1], [41, 1]], uri: uri_js_1.URI.parse('https://en.wikipedia.org/wiki/Zürich') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '請參閱 http://go.microsoft.com/fwlink/?LinkId=761051。', [{ range: [[8, 1], [53, 1]], uri: uri_js_1.URI.parse('http://go.microsoft.com/fwlink/?LinkId=761051') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '（請參閱 http://go.microsoft.com/fwlink/?LinkId=761051）', [{ range: [[10, 1], [55, 1]], uri: uri_js_1.URI.parse('http://go.microsoft.com/fwlink/?LinkId=761051') }]],
        [links_js_1.TerminalBuiltinLinkType.LocalFile, 'x = "file:///foo.bar";', [{ range: [[6, 1], [20, 1]], uri: uri_js_1.URI.parse('file:///foo.bar') }], uri_js_1.URI.parse('file:///foo.bar')],
        [links_js_1.TerminalBuiltinLinkType.LocalFile, 'x = "file://c:/foo.bar";', [{ range: [[6, 1], [22, 1]], uri: uri_js_1.URI.parse('file://c:/foo.bar') }], uri_js_1.URI.parse('file://c:/foo.bar')],
        [links_js_1.TerminalBuiltinLinkType.LocalFile, 'x = "file://shares/foo.bar";', [{ range: [[6, 1], [26, 1]], uri: uri_js_1.URI.parse('file://shares/foo.bar') }], uri_js_1.URI.parse('file://shares/foo.bar')],
        [links_js_1.TerminalBuiltinLinkType.LocalFile, 'x = "file://shäres/foo.bar";', [{ range: [[6, 1], [26, 1]], uri: uri_js_1.URI.parse('file://shäres/foo.bar') }], uri_js_1.URI.parse('file://shäres/foo.bar')],
        [links_js_1.TerminalBuiltinLinkType.Url, 'Some text, then http://www.bing.com.', [{ range: [[17, 1], [35, 1]], uri: uri_js_1.URI.parse('http://www.bing.com') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'let url = `http://***/_api/web/lists/GetByTitle(\'Teambuildingaanvragen\')/items`;', [{ range: [[12, 1], [78, 1]], uri: uri_js_1.URI.parse('http://***/_api/web/lists/GetByTitle(\'Teambuildingaanvragen\')/items') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '7. At this point, ServiceMain has been called.  There is no functionality presently in ServiceMain, but you can consult the [MSDN documentation](https://msdn.microsoft.com/en-us/library/windows/desktop/ms687414(v=vs.85).aspx) to add functionality as desired!', [{ range: [[66, 2], [64, 3]], uri: uri_js_1.URI.parse('https://msdn.microsoft.com/en-us/library/windows/desktop/ms687414(v=vs.85).aspx') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'let x = "http://[::1]:5000/connect/token"', [{ range: [[10, 1], [40, 1]], uri: uri_js_1.URI.parse('http://[::1]:5000/connect/token') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, '2. Navigate to **https://portal.azure.com**', [{ range: [[18, 1], [41, 1]], uri: uri_js_1.URI.parse('https://portal.azure.com') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'POST|https://portal.azure.com|2019-12-05|', [{ range: [[6, 1], [29, 1]], uri: uri_js_1.URI.parse('https://portal.azure.com') }]],
        [links_js_1.TerminalBuiltinLinkType.Url, 'aa  https://foo.bar/[this is foo site]  aa', [{ range: [[5, 1], [38, 1]], uri: uri_js_1.URI.parse('https://foo.bar/[this is foo site]') }]]
    ];
    for (const c of linkComputerCases) {
        test('link computer case: `' + c[1] + '`', async () => {
            validResources = c[3] ? [c[3]] : [];
            await assertLink(c[0], c[1], c[2]);
        });
    }
    test('should support multiple link results', async () => {
        await assertLink(links_js_1.TerminalBuiltinLinkType.Url, 'http://foo.bar http://bar.foo', [
            { range: [[1, 1], [14, 1]], uri: uri_js_1.URI.parse('http://foo.bar') },
            { range: [[16, 1], [29, 1]], uri: uri_js_1.URI.parse('http://bar.foo') }
        ]);
    });
    test('should detect file:// links with :line suffix', async () => {
        validResources = [uri_js_1.URI.file('c:/folder/file')];
        await assertLink(links_js_1.TerminalBuiltinLinkType.LocalFile, 'file:///c:/folder/file:23', [
            { range: [[1, 1], [25, 1]], uri: uri_js_1.URI.parse('file:///c:/folder/file') }
        ]);
    });
    test('should detect file:// links with :line:col suffix', async () => {
        validResources = [uri_js_1.URI.file('c:/folder/file')];
        await assertLink(links_js_1.TerminalBuiltinLinkType.LocalFile, 'file:///c:/folder/file:23:10', [
            { range: [[1, 1], [28, 1]], uri: uri_js_1.URI.parse('file:///c:/folder/file') }
        ]);
    });
    test('should filter out https:// link that exceed 4096 characters', async () => {
        // 8 + 200 * 10 = 2008 characters
        await assertLink(links_js_1.TerminalBuiltinLinkType.Url, `https://${'foobarbaz/'.repeat(200)}`, [{
                range: [[1, 1], [8, 26]],
                uri: uri_js_1.URI.parse(`https://${'foobarbaz/'.repeat(200)}`)
            }]);
        // 8 + 450 * 10 = 4508 characters
        await assertLink(links_js_1.TerminalBuiltinLinkType.Url, `https://${'foobarbaz/'.repeat(450)}`, []);
    });
    test('should filter out file:// links that exceed 4096 characters', async () => {
        // 8 + 200 * 10 = 2008 characters
        validResources = [uri_js_1.URI.file(`/${'foobarbaz/'.repeat(200)}`)];
        await assertLink(links_js_1.TerminalBuiltinLinkType.LocalFile, `file:///${'foobarbaz/'.repeat(200)}`, [{
                uri: uri_js_1.URI.parse(`file:///${'foobarbaz/'.repeat(200)}`),
                range: [[1, 1], [8, 26]]
            }]);
        // 8 + 450 * 10 = 4508 characters
        validResources = [uri_js_1.URI.file(`/${'foobarbaz/'.repeat(450)}`)];
        await assertLink(links_js_1.TerminalBuiltinLinkType.LocalFile, `file:///${'foobarbaz/'.repeat(450)}`, []);
    });
});
