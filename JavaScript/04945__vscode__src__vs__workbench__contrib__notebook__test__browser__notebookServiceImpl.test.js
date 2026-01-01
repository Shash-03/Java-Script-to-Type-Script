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
const event_js_1 = require("../../../../../base/common/event.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const notebookServiceImpl_js_1 = require("../../browser/services/notebookServiceImpl.js");
const notebookProvider_js_1 = require("../../common/notebookProvider.js");
const editorResolverService_js_1 = require("../../../../services/editor/browser/editorResolverService.js");
const editorResolverService_js_2 = require("../../../../services/editor/common/editorResolverService.js");
const extensions_js_1 = require("../../../../services/extensions/common/extensions.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
suite('NotebookProviderInfoStore', function () {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('Can\'t open untitled notebooks in test #119363', function () {
        const instantiationService = (0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, disposables);
        const store = new notebookServiceImpl_js_1.NotebookProviderInfoStore(new class extends (0, mock_js_1.mock)() {
            get() { return ''; }
            store() { }
            getObject() { return {}; }
        }, new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidRegisterExtensions = event_js_1.Event.None;
            }
        }, disposables.add(instantiationService.createInstance(editorResolverService_js_1.EditorResolverService)), new testConfigurationService_js_1.TestConfigurationService(), new class extends (0, mock_js_1.mock)() {
            constructor() {
                super(...arguments);
                this.onDidChangeScreenReaderOptimized = event_js_1.Event.None;
            }
        }, instantiationService, new class extends (0, mock_js_1.mock)() {
            hasProvider() { return true; }
        }, new class extends (0, mock_js_1.mock)() {
        }, new class extends (0, mock_js_1.mock)() {
        });
        disposables.add(store);
        const fooInfo = new notebookProvider_js_1.NotebookProviderInfo({
            extension: extensions_js_1.nullExtensionDescription.identifier,
            id: 'foo',
            displayName: 'foo',
            selectors: [{ filenamePattern: '*.foo' }],
            priority: editorResolverService_js_2.RegisteredEditorPriority.default,
            providerDisplayName: 'foo',
        });
        const barInfo = new notebookProvider_js_1.NotebookProviderInfo({
            extension: extensions_js_1.nullExtensionDescription.identifier,
            id: 'bar',
            displayName: 'bar',
            selectors: [{ filenamePattern: '*.bar' }],
            priority: editorResolverService_js_2.RegisteredEditorPriority.default,
            providerDisplayName: 'bar',
        });
        store.add(fooInfo);
        store.add(barInfo);
        assert_1.default.ok(store.get('foo'));
        assert_1.default.ok(store.get('bar'));
        assert_1.default.ok(!store.get('barfoo'));
        let providers = store.getContributedNotebook(uri_js_1.URI.parse('file:///test/nb.foo'));
        assert_1.default.strictEqual(providers.length, 1);
        assert_1.default.strictEqual(providers[0] === fooInfo, true);
        providers = store.getContributedNotebook(uri_js_1.URI.parse('file:///test/nb.bar'));
        assert_1.default.strictEqual(providers.length, 1);
        assert_1.default.strictEqual(providers[0] === barInfo, true);
        providers = store.getContributedNotebook(uri_js_1.URI.parse('untitled:///Untitled-1'));
        assert_1.default.strictEqual(providers.length, 2);
        assert_1.default.strictEqual(providers[0] === fooInfo, true);
        assert_1.default.strictEqual(providers[1] === barInfo, true);
        providers = store.getContributedNotebook(uri_js_1.URI.parse('untitled:///test/nb.bar'));
        assert_1.default.strictEqual(providers.length, 1);
        assert_1.default.strictEqual(providers[0] === barInfo, true);
    });
});
