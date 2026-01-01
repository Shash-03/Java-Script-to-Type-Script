"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
const amdX_js_1 = require("../../../../../../amdX.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const productService_js_1 = require("../../../../../../platform/product/common/productService.js");
const links_js_1 = require("../../browser/links.js");
const terminalWordLinkDetector_js_1 = require("../../browser/terminalWordLinkDetector.js");
const linkTestUtils_js_1 = require("./linkTestUtils.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
suite('Workbench - TerminalWordLinkDetector', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let configurationService;
    let detector;
    let xterm;
    let instantiationService;
    setup(async () => {
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService());
        configurationService = new testConfigurationService_js_1.TestConfigurationService();
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: '' } });
        instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        instantiationService.set(productService_js_1.IProductService, workbenchTestServices_js_1.TestProductService);
        const TerminalCtor = (await (0, amdX_js_1.importAMDNodeModule)('@xterm/xterm', 'lib/xterm.js')).Terminal;
        xterm = store.add(new TerminalCtor({ allowProposedApi: true, cols: 80, rows: 30 }));
        detector = store.add(instantiationService.createInstance(terminalWordLinkDetector_js_1.TerminalWordLinkDetector, xterm));
    });
    async function assertLink(text, expected) {
        await (0, linkTestUtils_js_1.assertLinkHelper)(text, expected, detector, links_js_1.TerminalBuiltinLinkType.Search);
    }
    suite('should link words as defined by wordSeparators', () => {
        test('" ()[]"', async () => {
            await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ()[]' } });
            // eslint-disable-next-line local/code-no-any-casts
            configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
            await assertLink('foo', [{ range: [[1, 1], [3, 1]], text: 'foo' }]);
            await assertLink(' foo ', [{ range: [[2, 1], [4, 1]], text: 'foo' }]);
            await assertLink('(foo)', [{ range: [[2, 1], [4, 1]], text: 'foo' }]);
            await assertLink('[foo]', [{ range: [[2, 1], [4, 1]], text: 'foo' }]);
            await assertLink('{foo}', [{ range: [[1, 1], [5, 1]], text: '{foo}' }]);
        });
        test('" "', async () => {
            await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
            // eslint-disable-next-line local/code-no-any-casts
            configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
            await assertLink('foo', [{ range: [[1, 1], [3, 1]], text: 'foo' }]);
            await assertLink(' foo ', [{ range: [[2, 1], [4, 1]], text: 'foo' }]);
            await assertLink('(foo)', [{ range: [[1, 1], [5, 1]], text: '(foo)' }]);
            await assertLink('[foo]', [{ range: [[1, 1], [5, 1]], text: '[foo]' }]);
            await assertLink('{foo}', [{ range: [[1, 1], [5, 1]], text: '{foo}' }]);
        });
        test('" []"', async () => {
            await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' []' } });
            // eslint-disable-next-line local/code-no-any-casts
            configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
            await assertLink('aabbccdd.txt ', [{ range: [[1, 1], [12, 1]], text: 'aabbccdd.txt' }]);
            await assertLink(' aabbccdd.txt ', [{ range: [[2, 1], [13, 1]], text: 'aabbccdd.txt' }]);
            await assertLink(' [aabbccdd.txt] ', [{ range: [[3, 1], [14, 1]], text: 'aabbccdd.txt' }]);
        });
    });
    suite('should ignore powerline symbols', () => {
        for (let i = 0xe0b0; i <= 0xe0bf; i++) {
            test(`\\u${i.toString(16)}`, async () => {
                await assertLink(`${String.fromCharCode(i)}foo${String.fromCharCode(i)}`, [{ range: [[2, 1], [4, 1]], text: 'foo' }]);
            });
        }
    });
    // These are failing - the link's start x is 1 px too far to the right bc it starts
    // with a wide character, which the terminalLinkHelper currently doesn't account for
    test.skip('should support wide characters', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' []' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('我是学生.txt ', [{ range: [[1, 1], [12, 1]], text: '我是学生.txt' }]);
        await assertLink(' 我是学生.txt ', [{ range: [[2, 1], [13, 1]], text: '我是学生.txt' }]);
        await assertLink(' [我是学生.txt] ', [{ range: [[3, 1], [14, 1]], text: '我是学生.txt' }]);
    });
    test('should support multiple link results', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('foo bar', [
            { range: [[1, 1], [3, 1]], text: 'foo' },
            { range: [[5, 1], [7, 1]], text: 'bar' }
        ]);
    });
    test('should remove trailing colon in the link results', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('foo:5:6: bar:0:32:', [
            { range: [[1, 1], [7, 1]], text: 'foo:5:6' },
            { range: [[10, 1], [17, 1]], text: 'bar:0:32' }
        ]);
    });
    test('should support wrapping', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('fsdjfsdkfjslkdfjskdfjsldkfjsdlkfjslkdjfskldjflskdfjskldjflskdfjsdklfjsdklfjsldkfjsdlkfjsdlkfjsdlkfjsldkfjslkdfjsdlkfjsldkfjsdlkfjskdfjsldkfjsdlkfjslkdfjsdlkfjsldkfjsldkfjsldkfjslkdfjsdlkfjslkdfjsdklfsd', [
            { range: [[1, 1], [41, 3]], text: 'fsdjfsdkfjslkdfjskdfjsldkfjsdlkfjslkdjfskldjflskdfjskldjflskdfjsdklfjsdklfjsldkfjsdlkfjsdlkfjsdlkfjsldkfjslkdfjsdlkfjsldkfjsdlkfjskdfjsldkfjsdlkfjslkdfjsdlkfjsldkfjsldkfjsldkfjslkdfjsdlkfjslkdfjsdklfsd' },
        ]);
    });
    test('should support wrapping with multiple links', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('fsdjfsdkfjslkdfjskdfjsldkfj sdlkfjslkdjfskldjflskdfjskldjflskdfj sdklfjsdklfjsldkfjsdlkfjsdlkfjsdlkfjsldkfjslkdfjsdlkfjsldkfjsdlkfjskdfjsldkfjsdlkfjslkdfjsdlkfjsldkfjsldkfjsldkfjslkdfjsdlkfjslkdfjsdklfsd', [
            { range: [[1, 1], [27, 1]], text: 'fsdjfsdkfjslkdfjskdfjsldkfj' },
            { range: [[29, 1], [64, 1]], text: 'sdlkfjslkdjfskldjflskdfjskldjflskdfj' },
            { range: [[66, 1], [43, 3]], text: 'sdklfjsdklfjsldkfjsdlkfjsdlkfjsdlkfjsldkfjslkdfjsdlkfjsldkfjsdlkfjskdfjsldkfjsdlkfjslkdfjsdlkfjsldkfjsldkfjsldkfjslkdfjsdlkfjslkdfjsdklfsd' }
        ]);
    });
    test('does not return any links for empty text', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('', []);
    });
    test('should support file scheme links', async () => {
        await configurationService.setUserConfiguration('terminal', { integrated: { wordSeparators: ' ' } });
        // eslint-disable-next-line local/code-no-any-casts
        configurationService.onDidChangeConfigurationEmitter.fire({ affectsConfiguration: () => true });
        await assertLink('file:///C:/users/test/file.txt ', [{ range: [[1, 1], [30, 1]], text: 'file:///C:/users/test/file.txt' }]);
        await assertLink('file:///C:/users/test/file.txt:1:10 ', [{ range: [[1, 1], [35, 1]], text: 'file:///C:/users/test/file.txt:1:10' }]);
    });
});
