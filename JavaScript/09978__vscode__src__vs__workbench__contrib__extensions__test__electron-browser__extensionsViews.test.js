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
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const extensionsViews_js_1 = require("../../browser/extensionsViews.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const extensions_js_1 = require("../../common/extensions.js");
const extensionsWorkbenchService_js_1 = require("../../browser/extensionsWorkbenchService.js");
const extensionManagement_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagement_js_2 = require("../../../../services/extensionManagement/common/extensionManagement.js");
const extensionRecommendations_js_1 = require("../../../../services/extensionRecommendations/common/extensionRecommendations.js");
const extensionManagementUtil_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const extensionEnablementService_test_js_1 = require("../../../../services/extensionManagement/test/browser/extensionEnablementService.test.js");
const extensionGalleryService_js_1 = require("../../../../../platform/extensionManagement/common/extensionGalleryService.js");
const url_js_1 = require("../../../../../platform/url/common/url.js");
const event_js_1 = require("../../../../../base/common/event.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const extensions_js_2 = require("../../../../services/extensions/common/extensions.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/electron-browser/workbenchTestServices.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const urlService_js_1 = require("../../../../../platform/url/common/urlService.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const remoteAgentService_js_1 = require("../../../../services/remote/common/remoteAgentService.js");
const remoteAgentService_js_2 = require("../../../../services/remote/electron-browser/remoteAgentService.js");
const extensions_js_3 = require("../../../../../platform/extensions/common/extensions.js");
const services_js_1 = require("../../../../../platform/ipc/electron-browser/services.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const actions_js_1 = require("../../../../../platform/actions/common/actions.js");
const workbenchTestServices_js_3 = require("../../../../test/common/workbenchTestServices.js");
const views_js_1 = require("../../../../common/views.js");
const network_js_1 = require("../../../../../base/common/network.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const process_js_1 = require("../../../../../base/common/process.js");
const productService_js_1 = require("../../../../../platform/product/common/productService.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const update_js_1 = require("../../../../../platform/update/common/update.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const userDataProfile_js_1 = require("../../../../services/userDataProfile/common/userDataProfile.js");
const userDataProfileService_js_1 = require("../../../../services/userDataProfile/common/userDataProfileService.js");
const userDataProfile_js_2 = require("../../../../../platform/userDataProfile/common/userDataProfile.js");
suite('ExtensionsViews Tests', () => {
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let testableView;
    const localEnabledTheme = aLocalExtension('first-enabled-extension', { categories: ['Themes', 'random'] }, { installedTimestamp: 123456 });
    const localEnabledLanguage = aLocalExtension('second-enabled-extension', { categories: ['Programming languages'], version: '1.0.0' }, { installedTimestamp: Date.now(), updated: false });
    const localDisabledTheme = aLocalExtension('first-disabled-extension', { categories: ['themes'] }, { installedTimestamp: 234567 });
    const localDisabledLanguage = aLocalExtension('second-disabled-extension', { categories: ['programming languages'] }, { installedTimestamp: Date.now() - 50000, updated: true });
    const localRandom = aLocalExtension('random-enabled-extension', { categories: ['random'] }, { installedTimestamp: 345678 });
    const builtInTheme = aLocalExtension('my-theme', { categories: ['Themes'], contributes: { themes: ['my-theme'] } }, { type: extensions_js_3.ExtensionType.System, installedTimestamp: 222 });
    const builtInBasic = aLocalExtension('my-lang', { categories: ['Programming Languages'], contributes: { grammars: [{ language: 'my-language' }] } }, { type: extensions_js_3.ExtensionType.System, installedTimestamp: 666666 });
    let queryPage = aPage([]);
    const galleryExtensions = [];
    const workspaceRecommendationA = aGalleryExtension('workspace-recommendation-A');
    const workspaceRecommendationB = aGalleryExtension('workspace-recommendation-B');
    const configBasedRecommendationA = aGalleryExtension('configbased-recommendation-A');
    const configBasedRecommendationB = aGalleryExtension('configbased-recommendation-B');
    const fileBasedRecommendationA = aGalleryExtension('filebased-recommendation-A');
    const fileBasedRecommendationB = aGalleryExtension('filebased-recommendation-B');
    const otherRecommendationA = aGalleryExtension('other-recommendation-A');
    setup(async () => {
        instantiationService = disposableStore.add(new instantiationServiceMock_js_1.TestInstantiationService());
        instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        instantiationService.stub(log_js_1.ILogService, log_js_1.NullLogService);
        instantiationService.stub(files_js_1.IFileService, disposableStore.add(new fileService_js_1.FileService(new log_js_1.NullLogService())));
        instantiationService.stub(productService_js_1.IProductService, {});
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_3.TestContextService());
        instantiationService.stub(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, extensionGalleryService_js_1.ExtensionGalleryService);
        instantiationService.stub(services_js_1.ISharedProcessService, workbenchTestServices_js_2.TestSharedProcessService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionManagementService, {
            onInstallExtension: event_js_1.Event.None,
            onDidInstallExtensions: event_js_1.Event.None,
            onUninstallExtension: event_js_1.Event.None,
            onDidUninstallExtension: event_js_1.Event.None,
            onDidUpdateExtensionMetadata: event_js_1.Event.None,
            onDidChangeProfile: event_js_1.Event.None,
            onProfileAwareDidInstallExtensions: event_js_1.Event.None,
            async getInstalled() { return []; },
            async getInstalledWorkspaceExtensions() { return []; },
            async canInstall() { return true; },
            async getExtensionsControlManifest() { return { malicious: [], deprecated: {}, search: [], publisherMapping: {} }; },
            async getTargetPlatform() { return (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch); },
            async updateMetadata(local) { return local; }
        });
        instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, remoteAgentService_js_2.RemoteAgentService);
        instantiationService.stub(contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService());
        instantiationService.stub(actions_js_1.IMenuService, new workbenchTestServices_js_1.TestMenuService());
        const localExtensionManagementServer = { extensionManagementService: instantiationService.get(extensionManagement_js_1.IExtensionManagementService), label: 'local', id: 'vscode-local' };
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, {
            get localExtensionManagementServer() {
                return localExtensionManagementServer;
            },
            getExtensionManagementServer(extension) {
                if (extension.location.scheme === network_js_1.Schemas.file) {
                    return localExtensionManagementServer;
                }
                throw new Error(`Invalid Extension ${extension.location}`);
            }
        });
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        instantiationService.stub(userDataProfile_js_1.IUserDataProfileService, disposableStore.add(new userDataProfileService_js_1.UserDataProfileService((0, userDataProfile_js_2.toUserDataProfile)('test', 'test', uri_js_1.URI.file('foo'), uri_js_1.URI.file('cache')))));
        const reasons = {};
        reasons[workspaceRecommendationA.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.Workspace };
        reasons[workspaceRecommendationB.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.Workspace };
        reasons[fileBasedRecommendationA.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.File };
        reasons[fileBasedRecommendationB.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.File };
        reasons[otherRecommendationA.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.Executable };
        reasons[configBasedRecommendationA.identifier.id] = { reasonId: extensionRecommendations_js_1.ExtensionRecommendationReason.WorkspaceConfig };
        instantiationService.stub(extensionRecommendations_js_1.IExtensionRecommendationsService, {
            getWorkspaceRecommendations() {
                return Promise.resolve([
                    workspaceRecommendationA.identifier.id,
                    workspaceRecommendationB.identifier.id
                ]);
            },
            getConfigBasedRecommendations() {
                return Promise.resolve({
                    important: [configBasedRecommendationA.identifier.id],
                    others: [configBasedRecommendationB.identifier.id],
                });
            },
            getImportantRecommendations() {
                return Promise.resolve([]);
            },
            getFileBasedRecommendations() {
                return [
                    fileBasedRecommendationA.identifier.id,
                    fileBasedRecommendationB.identifier.id
                ];
            },
            getOtherRecommendations() {
                return Promise.resolve([
                    configBasedRecommendationB.identifier.id,
                    otherRecommendationA.identifier.id
                ]);
            },
            getAllRecommendationsWithReason() {
                return reasons;
            }
        });
        instantiationService.stub(url_js_1.IURLService, urlService_js_1.NativeURLService);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [localEnabledTheme, localEnabledLanguage, localRandom, localDisabledTheme, localDisabledLanguage, builtInTheme, builtInBasic]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getExtensgetExtensionsControlManifestionsReport', {});
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, {
            query: async () => {
                return queryPage;
            },
            getCompatibleExtension: async (gallery) => {
                return gallery;
            },
            getExtensions: async (infos) => {
                const result = [];
                for (const info of infos) {
                    const extension = galleryExtensions.find(e => e.identifier.id === info.id);
                    if (extension) {
                        result.push(extension);
                    }
                }
                return result;
            },
            isEnabled: () => true,
            isExtensionCompatible: async () => true,
        });
        instantiationService.stub(views_js_1.IViewDescriptorService, {
            getViewLocationById() {
                return views_js_1.ViewContainerLocation.Sidebar;
            },
            onDidChangeLocation: event_js_1.Event.None
        });
        instantiationService.stub(extensions_js_2.IExtensionService, {
            onDidChangeExtensions: event_js_1.Event.None,
            extensions: [
                (0, extensions_js_2.toExtensionDescription)(localEnabledTheme),
                (0, extensions_js_2.toExtensionDescription)(localEnabledLanguage),
                (0, extensions_js_2.toExtensionDescription)(localRandom),
                (0, extensions_js_2.toExtensionDescription)(builtInTheme),
                (0, extensions_js_2.toExtensionDescription)(builtInBasic)
            ],
            canAddExtension: (extension) => true,
            whenInstalledExtensionsRegistered: () => Promise.resolve(true)
        });
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localDisabledTheme], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localDisabledLanguage], extensionManagement_js_2.EnablementState.DisabledGlobally);
        instantiationService.stub(update_js_1.IUpdateService, { onStateChange: event_js_1.Event.None, state: update_js_1.State.Uninitialized });
        instantiationService.set(extensions_js_1.IExtensionsWorkbenchService, disposableStore.add(instantiationService.createInstance(extensionsWorkbenchService_js_1.ExtensionsWorkbenchService)));
        testableView = disposableStore.add(instantiationService.createInstance(extensionsViews_js_1.ExtensionsListView, {}, { id: '', title: '' }));
        queryPage = aPage([]);
        galleryExtensions.splice(0, galleryExtensions.length, ...[
            workspaceRecommendationA,
            workspaceRecommendationB,
            configBasedRecommendationA,
            configBasedRecommendationB,
            fileBasedRecommendationA,
            fileBasedRecommendationB,
            otherRecommendationA
        ]);
    });
    test('Test query types', () => {
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isBuiltInExtensionsQuery('@builtin'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@installed'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@enabled'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@disabled'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@outdated'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@updates'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@sort:name'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@sort:updateDate'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@installed searchText'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@enabled searchText'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@disabled searchText'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@outdated searchText'), true);
        assert_1.default.strictEqual(extensionsViews_js_1.ExtensionsListView.isLocalExtensionsQuery('@updates searchText'), true);
    });
    test('Test empty query equates to sort by install count', async () => {
        const target = instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage());
        await testableView.show('');
        assert_1.default.ok(target.calledOnce);
        const options = target.args[0][0];
        assert_1.default.strictEqual(options.sortBy, extensionManagement_js_1.SortBy.InstallCount);
    });
    test('Test non empty query without sort doesnt use sortBy', async () => {
        const target = instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage());
        await testableView.show('some extension');
        assert_1.default.ok(target.calledOnce);
        const options = target.args[0][0];
        assert_1.default.strictEqual(options.sortBy, undefined);
    });
    test('Test query with sort uses sortBy', async () => {
        const target = instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage());
        await testableView.show('some extension @sort:rating');
        assert_1.default.ok(target.calledOnce);
        const options = target.args[0][0];
        assert_1.default.strictEqual(options.sortBy, extensionManagement_js_1.SortBy.WeightedRating);
    });
    test('Test default view actions required sorting', async () => {
        queryPage = aPage([aGalleryExtension(localEnabledLanguage.manifest.name, { ...localEnabledLanguage.manifest, version: '1.0.1', identifier: localDisabledLanguage.identifier })]);
        const workbenchService = instantiationService.get(extensions_js_1.IExtensionsWorkbenchService);
        const extension = (await workbenchService.queryLocal()).find(ex => ex.identifier.id === localEnabledLanguage.identifier.id);
        await new Promise(c => {
            const disposable = workbenchService.onChange(() => {
                if (extension?.outdated) {
                    disposable.dispose();
                    c();
                }
            });
            instantiationService.get(extensions_js_1.IExtensionsWorkbenchService).queryGallery(cancellation_js_1.CancellationToken.None);
        });
        const result = await testableView.show('@installed');
        assert_1.default.strictEqual(result.length, 5, 'Unexpected number of results for @installed query');
        const actual = [result.get(0).name, result.get(1).name, result.get(2).name, result.get(3).name, result.get(4).name];
        const expected = [localEnabledLanguage.manifest.name, localEnabledTheme.manifest.name, localRandom.manifest.name, localDisabledTheme.manifest.name, localDisabledLanguage.manifest.name];
        for (let i = 0; i < result.length; i++) {
            assert_1.default.strictEqual(actual[i], expected[i], 'Unexpected extension for @installed query with outadted extension.');
        }
    });
    test('Test installed query results', async () => {
        await testableView.show('@installed').then(result => {
            assert_1.default.strictEqual(result.length, 5, 'Unexpected number of results for @installed query');
            const actual = [result.get(0).name, result.get(1).name, result.get(2).name, result.get(3).name, result.get(4).name].sort();
            const expected = [localDisabledTheme.manifest.name, localEnabledTheme.manifest.name, localRandom.manifest.name, localDisabledLanguage.manifest.name, localEnabledLanguage.manifest.name];
            for (let i = 0; i < result.length; i++) {
                assert_1.default.strictEqual(actual[i], expected[i], 'Unexpected extension for @installed query.');
            }
        });
        await testableView.show('@installed first').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @installed query');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @installed query with search text.');
            assert_1.default.strictEqual(result.get(1).name, localDisabledTheme.manifest.name, 'Unexpected extension for @installed query with search text.');
        });
        await testableView.show('@disabled').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @disabled query');
            assert_1.default.strictEqual(result.get(0).name, localDisabledTheme.manifest.name, 'Unexpected extension for @disabled query.');
            assert_1.default.strictEqual(result.get(1).name, localDisabledLanguage.manifest.name, 'Unexpected extension for @disabled query.');
        });
        await testableView.show('@enabled').then(result => {
            assert_1.default.strictEqual(result.length, 3, 'Unexpected number of results for @enabled query');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @enabled query.');
            assert_1.default.strictEqual(result.get(1).name, localRandom.manifest.name, 'Unexpected extension for @enabled query.');
            assert_1.default.strictEqual(result.get(2).name, localEnabledLanguage.manifest.name, 'Unexpected extension for @enabled query.');
        });
        await testableView.show('@builtin category:themes').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @builtin category:themes query');
            assert_1.default.strictEqual(result.get(0).name, builtInTheme.manifest.name, 'Unexpected extension for @builtin:themes query.');
        });
        await testableView.show('@builtin category:"programming languages"').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @builtin:basics query');
            assert_1.default.strictEqual(result.get(0).name, builtInBasic.manifest.name, 'Unexpected extension for @builtin:basics query.');
        });
        await testableView.show('@builtin').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @builtin query');
            assert_1.default.strictEqual(result.get(0).name, builtInBasic.manifest.name, 'Unexpected extension for @builtin query.');
            assert_1.default.strictEqual(result.get(1).name, builtInTheme.manifest.name, 'Unexpected extension for @builtin query.');
        });
        await testableView.show('@builtin my-theme').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @builtin query');
            assert_1.default.strictEqual(result.get(0).name, builtInTheme.manifest.name, 'Unexpected extension for @builtin query.');
        });
    });
    test('Test installed query with category', async () => {
        await testableView.show('@installed category:themes').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @installed query with category');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @installed query with category.');
            assert_1.default.strictEqual(result.get(1).name, localDisabledTheme.manifest.name, 'Unexpected extension for @installed query with category.');
        });
        await testableView.show('@installed category:"themes"').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @installed query with quoted category');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @installed query with quoted category.');
            assert_1.default.strictEqual(result.get(1).name, localDisabledTheme.manifest.name, 'Unexpected extension for @installed query with quoted category.');
        });
        await testableView.show('@installed category:"programming languages"').then(result => {
            assert_1.default.strictEqual(result.length, 2, 'Unexpected number of results for @installed query with quoted category including space');
            assert_1.default.strictEqual(result.get(0).name, localEnabledLanguage.manifest.name, 'Unexpected extension for @installed query with quoted category including space.');
            assert_1.default.strictEqual(result.get(1).name, localDisabledLanguage.manifest.name, 'Unexpected extension for @installed query with quoted category inlcuding space.');
        });
        await testableView.show('@installed category:themes category:random').then(result => {
            assert_1.default.strictEqual(result.length, 3, 'Unexpected number of results for @installed query with multiple category');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @installed query with multiple category.');
            assert_1.default.strictEqual(result.get(1).name, localRandom.manifest.name, 'Unexpected extension for @installed query with multiple category.');
            assert_1.default.strictEqual(result.get(2).name, localDisabledTheme.manifest.name, 'Unexpected extension for @installed query with multiple category.');
        });
        await testableView.show('@enabled category:themes').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @enabled query with category');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @enabled query with category.');
        });
        await testableView.show('@enabled category:"themes"').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @enabled query with quoted category');
            assert_1.default.strictEqual(result.get(0).name, localEnabledTheme.manifest.name, 'Unexpected extension for @enabled query with quoted category.');
        });
        await testableView.show('@enabled category:"programming languages"').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @enabled query with quoted category inlcuding space');
            assert_1.default.strictEqual(result.get(0).name, localEnabledLanguage.manifest.name, 'Unexpected extension for @enabled query with quoted category including space.');
        });
        await testableView.show('@disabled category:themes').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @disabled query with category');
            assert_1.default.strictEqual(result.get(0).name, localDisabledTheme.manifest.name, 'Unexpected extension for @disabled query with category.');
        });
        await testableView.show('@disabled category:"themes"').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @disabled query with quoted category');
            assert_1.default.strictEqual(result.get(0).name, localDisabledTheme.manifest.name, 'Unexpected extension for @disabled query with quoted category.');
        });
        await testableView.show('@disabled category:"programming languages"').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @disabled query with quoted category inlcuding space');
            assert_1.default.strictEqual(result.get(0).name, localDisabledLanguage.manifest.name, 'Unexpected extension for @disabled query with quoted category including space.');
        });
    });
    test('Test local query with sorting order', async () => {
        await testableView.show('@recentlyUpdated').then(result => {
            assert_1.default.strictEqual(result.length, 1, 'Unexpected number of results for @recentlyUpdated');
            assert_1.default.strictEqual(result.get(0).name, localDisabledLanguage.manifest.name, 'Unexpected default sort order of extensions for @recentlyUpdate query');
        });
        await testableView.show('@installed @sort:updateDate').then(result => {
            assert_1.default.strictEqual(result.length, 5, 'Unexpected number of results for @sort:updateDate. Expected all localy installed Extension which are not builtin');
            const actual = [result.get(0).local?.installedTimestamp, result.get(1).local?.installedTimestamp, result.get(2).local?.installedTimestamp, result.get(3).local?.installedTimestamp, result.get(4).local?.installedTimestamp];
            const expected = [localEnabledLanguage.installedTimestamp, localDisabledLanguage.installedTimestamp, localRandom.installedTimestamp, localDisabledTheme.installedTimestamp, localEnabledTheme.installedTimestamp];
            for (let i = 0; i < result.length; i++) {
                assert_1.default.strictEqual(actual[i], expected[i], 'Unexpected extension sorting for @sort:updateDate query.');
            }
        });
    });
    test('Test @recommended:workspace query', () => {
        const workspaceRecommendedExtensions = [
            workspaceRecommendationA,
            workspaceRecommendationB,
            configBasedRecommendationA,
        ];
        return testableView.show('@recommended:workspace').then(result => {
            assert_1.default.strictEqual(result.length, workspaceRecommendedExtensions.length);
            for (let i = 0; i < workspaceRecommendedExtensions.length; i++) {
                assert_1.default.strictEqual(result.get(i).identifier.id, workspaceRecommendedExtensions[i].identifier.id);
            }
        });
    });
    test('Test @recommended query', async () => {
        const allRecommendedExtensions = [
            fileBasedRecommendationA,
            fileBasedRecommendationB,
            configBasedRecommendationB,
            otherRecommendationA
        ];
        const result = await testableView.show('@recommended');
        assert_1.default.strictEqual(result.length, allRecommendedExtensions.length);
        for (let i = 0; i < allRecommendedExtensions.length; i++) {
            assert_1.default.strictEqual(result.get(i).identifier.id, allRecommendedExtensions[i].identifier.id);
        }
    });
    test('Test @recommended:all query', async () => {
        const allRecommendedExtensions = [
            workspaceRecommendationA,
            workspaceRecommendationB,
            configBasedRecommendationA,
            fileBasedRecommendationA,
            fileBasedRecommendationB,
            configBasedRecommendationB,
            otherRecommendationA,
        ];
        const result = await testableView.show('@recommended:all');
        assert_1.default.strictEqual(result.length, allRecommendedExtensions.length);
        for (let i = 0; i < allRecommendedExtensions.length; i++) {
            assert_1.default.strictEqual(result.get(i).identifier.id, allRecommendedExtensions[i].identifier.id);
        }
    });
    test('Test search', async () => {
        const results = [
            fileBasedRecommendationA,
            workspaceRecommendationA,
            otherRecommendationA,
            workspaceRecommendationB
        ];
        queryPage = aPage(results);
        const result = await testableView.show('search-me');
        assert_1.default.strictEqual(result.length, results.length);
        for (let i = 0; i < results.length; i++) {
            assert_1.default.strictEqual(result.get(i).identifier.id, results[i].identifier.id);
        }
    });
    test('Test preferred search experiment', async () => {
        queryPage = aPage([
            fileBasedRecommendationA,
            workspaceRecommendationA,
            otherRecommendationA,
            workspaceRecommendationB
        ], 5);
        const notInFirstPage = aGalleryExtension('not-in-first-page');
        galleryExtensions.push(notInFirstPage);
        const expected = [
            workspaceRecommendationA,
            notInFirstPage,
            workspaceRecommendationB,
            fileBasedRecommendationA,
            otherRecommendationA,
        ];
        instantiationService.stubPromise(extensionManagement_js_2.IWorkbenchExtensionManagementService, 'getExtensionsControlManifest', {
            malicious: [], deprecated: {},
            search: [{
                    query: 'search-me',
                    preferredResults: [
                        workspaceRecommendationA.identifier.id,
                        notInFirstPage.identifier.id,
                        workspaceRecommendationB.identifier.id
                    ]
                }]
        });
        const testObject = disposableStore.add(instantiationService.createInstance(extensionsViews_js_1.ExtensionsListView, {}, { id: '', title: '' }));
        const result = await testObject.show('search-me');
        assert_1.default.strictEqual(result.length, expected.length);
        for (let i = 0; i < expected.length; i++) {
            assert_1.default.strictEqual(result.get(i).identifier.id, expected[i].identifier.id);
        }
    });
    test('Skip preferred search experiment when user defines sort order', async () => {
        const realResults = [
            fileBasedRecommendationA,
            workspaceRecommendationA,
            otherRecommendationA,
            workspaceRecommendationB
        ];
        queryPage = aPage(realResults);
        const result = await testableView.show('search-me @sort:installs');
        assert_1.default.strictEqual(result.length, realResults.length);
        for (let i = 0; i < realResults.length; i++) {
            assert_1.default.strictEqual(result.get(i).identifier.id, realResults[i].identifier.id);
        }
    });
    function aLocalExtension(name = 'someext', manifest = {}, properties = {}) {
        manifest = { name, publisher: 'pub', version: '1.0.0', ...manifest };
        properties = {
            type: extensions_js_3.ExtensionType.User,
            location: uri_js_1.URI.file(`pub.${name}`),
            identifier: { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(manifest.publisher, manifest.name) },
            metadata: { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(manifest.publisher, manifest.name), publisherId: manifest.publisher, publisherDisplayName: 'somename' },
            ...properties,
            isValid: properties.isValid ?? true,
        };
        properties.isBuiltin = properties.type === extensions_js_3.ExtensionType.System;
        return Object.create({ manifest, ...properties });
    }
    function aGalleryExtension(name, properties = {}, galleryExtensionProperties = {}, assets = {}) {
        const targetPlatform = (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch);
        const galleryExtension = Object.create({ name, publisher: 'pub', version: '1.0.0', allTargetPlatforms: [targetPlatform], properties: {}, assets: {}, ...properties });
        galleryExtension.properties = { ...galleryExtension.properties, dependencies: [], targetPlatform, ...galleryExtensionProperties };
        galleryExtension.assets = { ...galleryExtension.assets, ...assets };
        galleryExtension.identifier = { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(galleryExtension.publisher, galleryExtension.name), uuid: (0, uuid_js_1.generateUuid)() };
        return galleryExtension;
    }
    function aPage(objects = [], total) {
        return { firstPage: objects, total: total ?? objects.length, pageSize: objects.length, getPage: () => null };
    }
});
