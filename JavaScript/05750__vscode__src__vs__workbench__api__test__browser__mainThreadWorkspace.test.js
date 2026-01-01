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
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const mainThreadWorkspace_js_1 = require("../../browser/mainThreadWorkspace.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const search_js_1 = require("../../../services/search/common/search.js");
const workbenchTestServices_js_1 = require("../../../test/browser/workbenchTestServices.js");
const uri_js_1 = require("../../../../base/common/uri.js");
suite('MainThreadWorkspace', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let configService;
    let instantiationService;
    setup(() => {
        instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        configService = instantiationService.get(configuration_js_1.IConfigurationService);
        configService.setUserConfiguration('search', {});
    });
    test('simple', () => {
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.strictEqual(query.folderQueries.length, 1);
                assert_1.default.strictEqual(query.folderQueries[0].disregardIgnoreFiles, true);
                assert_1.default.deepStrictEqual({ ...query.includePattern }, { 'foo': true });
                assert_1.default.strictEqual(query.maxResults, 10);
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(null, { maxResults: 10, includePattern: 'foo', disregardSearchExcludeSettings: true }, cancellation_js_1.CancellationToken.None);
    });
    test('exclude defaults', () => {
        configService.setUserConfiguration('search', {
            'exclude': { 'searchExclude': true }
        });
        configService.setUserConfiguration('files', {
            'exclude': { 'filesExclude': true }
        });
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.strictEqual(query.folderQueries.length, 1);
                assert_1.default.strictEqual(query.folderQueries[0].disregardIgnoreFiles, true);
                assert_1.default.strictEqual(query.folderQueries[0].excludePattern?.length, 1);
                assert_1.default.deepStrictEqual(query.folderQueries[0].excludePattern[0].pattern, { 'filesExclude': true });
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(null, { maxResults: 10, includePattern: '', disregardSearchExcludeSettings: true }, cancellation_js_1.CancellationToken.None);
    });
    test('disregard excludes', () => {
        configService.setUserConfiguration('search', {
            'exclude': { 'searchExclude': true }
        });
        configService.setUserConfiguration('files', {
            'exclude': { 'filesExclude': true }
        });
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.deepStrictEqual(query.folderQueries[0].excludePattern, []);
                assert_1.default.deepStrictEqual(query.excludePattern, undefined);
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(null, { maxResults: 10, includePattern: '', disregardSearchExcludeSettings: true, disregardExcludeSettings: true }, cancellation_js_1.CancellationToken.None);
    });
    test('do not disregard anything if disregardExcludeSettings is true', () => {
        configService.setUserConfiguration('search', {
            'exclude': { 'searchExclude': true }
        });
        configService.setUserConfiguration('files', {
            'exclude': { 'filesExclude': true }
        });
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.strictEqual(query.folderQueries.length, 1);
                assert_1.default.strictEqual(query.folderQueries[0].disregardIgnoreFiles, true);
                assert_1.default.deepStrictEqual(query.folderQueries[0].excludePattern, []);
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(null, { maxResults: 10, includePattern: '', disregardExcludeSettings: true, disregardSearchExcludeSettings: false }, cancellation_js_1.CancellationToken.None);
    });
    test('exclude string', () => {
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.deepStrictEqual(query.folderQueries[0].excludePattern, []);
                assert_1.default.deepStrictEqual({ ...query.excludePattern }, { 'exclude/**': true });
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(null, { maxResults: 10, includePattern: '', excludePattern: [{ pattern: 'exclude/**' }], disregardSearchExcludeSettings: true }, cancellation_js_1.CancellationToken.None);
    });
    test('Valid revived URI after moving to EH', () => {
        const uriComponents = {
            scheme: 'test',
            path: '/Users/username/Downloads',
        };
        instantiationService.stub(search_js_1.ISearchService, {
            fileSearch(query) {
                assert_1.default.strictEqual(query.folderQueries?.length, 1);
                assert_1.default.ok(uri_js_1.URI.isUri(query.folderQueries[0].folder));
                assert_1.default.strictEqual(query.folderQueries[0].folder.path, '/Users/username/Downloads');
                assert_1.default.strictEqual(query.folderQueries[0].folder.scheme, 'test');
                return Promise.resolve({ results: [], messages: [] });
            }
        });
        const mtw = disposables.add(instantiationService.createInstance(mainThreadWorkspace_js_1.MainThreadWorkspace, (0, testRPCProtocol_js_1.SingleProxyRPCProtocol)({ $initializeWorkspace: () => { } })));
        return mtw.$startFileSearch(uriComponents, { filePattern: '*.md' }, cancellation_js_1.CancellationToken.None);
    });
});
