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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sinon = __importStar(require("sinon"));
const assert_1 = __importDefault(require("assert"));
const uuid_js_1 = require("../../../../../base/common/uuid.js");
const extensions_js_1 = require("../../common/extensions.js");
const extensionsWorkbenchService_js_1 = require("../../browser/extensionsWorkbenchService.js");
const extensionManagement_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagement_js_2 = require("../../../../services/extensionManagement/common/extensionManagement.js");
const extensionRecommendations_js_1 = require("../../../../services/extensionRecommendations/common/extensionRecommendations.js");
const extensionManagementUtil_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const extensionEnablementService_test_js_1 = require("../../../../services/extensionManagement/test/browser/extensionEnablementService.test.js");
const extensionGalleryService_js_1 = require("../../../../../platform/extensionManagement/common/extensionGalleryService.js");
const url_js_1 = require("../../../../../platform/url/common/url.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const event_js_1 = require("../../../../../base/common/event.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const workbenchTestServices_js_1 = require("../../../../test/electron-browser/workbenchTestServices.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const progress_js_1 = require("../../../../../platform/progress/common/progress.js");
const progressService_js_1 = require("../../../../services/progress/browser/progressService.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const urlService_js_1 = require("../../../../../platform/url/common/urlService.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const extensions_js_2 = require("../../../../../platform/extensions/common/extensions.js");
const remoteAgentService_js_1 = require("../../../../services/remote/common/remoteAgentService.js");
const remoteAgentService_js_2 = require("../../../../services/remote/electron-browser/remoteAgentService.js");
const services_js_1 = require("../../../../../platform/ipc/electron-browser/services.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const productService_js_1 = require("../../../../../platform/product/common/productService.js");
const lifecycle_js_1 = require("../../../../services/lifecycle/common/lifecycle.js");
const workbenchTestServices_js_3 = require("../../../../test/browser/workbenchTestServices.js");
const network_js_1 = require("../../../../../base/common/network.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const process_js_1 = require("../../../../../base/common/process.js");
const extensions_js_3 = require("../../../../services/extensions/common/extensions.js");
const lifecycle_js_2 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const update_js_1 = require("../../../../../platform/update/common/update.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const userDataProfileService_js_1 = require("../../../../services/userDataProfile/common/userDataProfileService.js");
const userDataProfile_js_1 = require("../../../../services/userDataProfile/common/userDataProfile.js");
const userDataProfile_js_2 = require("../../../../../platform/userDataProfile/common/userDataProfile.js");
const dialogs_js_1 = require("../../../../../platform/dialogs/common/dialogs.js");
suite('ExtensionsWorkbenchServiceTest', () => {
    let instantiationService;
    let testObject;
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let installEvent, didInstallEvent, uninstallEvent, didUninstallEvent;
    setup(async () => {
        disposableStore.add((0, lifecycle_js_2.toDisposable)(() => sinon.restore()));
        installEvent = disposableStore.add(new event_js_1.Emitter());
        didInstallEvent = disposableStore.add(new event_js_1.Emitter());
        uninstallEvent = disposableStore.add(new event_js_1.Emitter());
        didUninstallEvent = disposableStore.add(new event_js_1.Emitter());
        instantiationService = disposableStore.add(new instantiationServiceMock_js_1.TestInstantiationService());
        instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        instantiationService.stub(log_js_1.ILogService, log_js_1.NullLogService);
        instantiationService.stub(files_js_1.IFileService, disposableStore.add(new fileService_js_1.FileService(new log_js_1.NullLogService())));
        instantiationService.stub(progress_js_1.IProgressService, progressService_js_1.ProgressService);
        instantiationService.stub(productService_js_1.IProductService, {});
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, extensionGalleryService_js_1.ExtensionGalleryService);
        instantiationService.stub(url_js_1.IURLService, urlService_js_1.NativeURLService);
        instantiationService.stub(services_js_1.ISharedProcessService, workbenchTestServices_js_1.TestSharedProcessService);
        instantiationService.stub(contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService());
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_2.TestContextService());
        stubConfiguration();
        instantiationService.stub(remoteAgentService_js_1.IRemoteAgentService, remoteAgentService_js_2.RemoteAgentService);
        instantiationService.stub(userDataProfile_js_1.IUserDataProfileService, disposableStore.add(new userDataProfileService_js_1.UserDataProfileService((0, userDataProfile_js_2.toUserDataProfile)('test', 'test', uri_js_1.URI.file('foo'), uri_js_1.URI.file('cache')))));
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionManagementService, {
            onDidInstallExtensions: didInstallEvent.event,
            // eslint-disable-next-line local/code-no-any-casts
            onInstallExtension: installEvent.event,
            // eslint-disable-next-line local/code-no-any-casts
            onUninstallExtension: uninstallEvent.event,
            // eslint-disable-next-line local/code-no-any-casts
            onDidUninstallExtension: didUninstallEvent.event,
            onDidUpdateExtensionMetadata: event_js_1.Event.None,
            onDidChangeProfile: event_js_1.Event.None,
            onProfileAwareDidInstallExtensions: event_js_1.Event.None,
            async getInstalled() { return []; },
            async getInstalledWorkspaceExtensions() { return []; },
            async getExtensionsControlManifest() { return { malicious: [], deprecated: {}, search: [], publisherMapping: {} }; },
            async updateMetadata(local, metadata) {
                local.identifier.uuid = metadata.id;
                local.publisherDisplayName = metadata.publisherDisplayName;
                local.publisherId = metadata.publisherId;
                return local;
            },
            async canInstall() { return true; },
            getTargetPlatform: async () => (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch),
            async resetPinnedStateForAllUserExtensions(pinned) { }
        });
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, (0, extensionEnablementService_test_js_1.anExtensionManagementServerService)({
            id: 'local',
            label: 'local',
            extensionManagementService: instantiationService.get(extensionManagement_js_1.IExtensionManagementService),
        }, null, null));
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        instantiationService.stub(lifecycle_js_1.ILifecycleService, disposableStore.add(new workbenchTestServices_js_3.TestLifecycleService()));
        instantiationService.stub(extensionManagement_js_1.IExtensionTipsService, disposableStore.add(instantiationService.createInstance(workbenchTestServices_js_1.TestExtensionTipsService)));
        instantiationService.stub(extensionRecommendations_js_1.IExtensionRecommendationsService, {});
        instantiationService.stub(notification_js_1.INotificationService, { prompt: () => null });
        instantiationService.stub(extensions_js_3.IExtensionService, {
            onDidChangeExtensions: event_js_1.Event.None,
            extensions: [],
            async whenInstalledExtensionsRegistered() { return true; }
        });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', []);
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, 'isEnabled', true);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage());
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getExtensions', []);
        instantiationService.stubPromise(notification_js_1.INotificationService, 'prompt', 0);
        instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).reset();
        instantiationService.stub(update_js_1.IUpdateService, { onStateChange: event_js_1.Event.None, state: update_js_1.State.Uninitialized });
    });
    test('test gallery extension', async () => {
        const expected = aGalleryExtension('expectedName', {
            displayName: 'expectedDisplayName',
            version: '1.5.0',
            publisherId: 'expectedPublisherId',
            publisher: 'expectedPublisher',
            publisherDisplayName: 'expectedPublisherDisplayName',
            description: 'expectedDescription',
            installCount: 1000,
            rating: 4,
            ratingCount: 100
        }, {
            dependencies: ['pub.1', 'pub.2'],
        }, {
            manifest: { uri: 'uri:manifest', fallbackUri: 'fallback:manifest' },
            readme: { uri: 'uri:readme', fallbackUri: 'fallback:readme' },
            changelog: { uri: 'uri:changelog', fallbackUri: 'fallback:changlog' },
            download: { uri: 'uri:download', fallbackUri: 'fallback:download' },
            icon: { uri: 'uri:icon', fallbackUri: 'fallback:icon' },
            license: { uri: 'uri:license', fallbackUri: 'fallback:license' },
            repository: { uri: 'uri:repository', fallbackUri: 'fallback:repository' },
            signature: { uri: 'uri:signature', fallbackUri: 'fallback:signature' },
            coreTranslations: []
        });
        testObject = await aWorkbenchService();
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(expected));
        return testObject.queryGallery(cancellation_js_1.CancellationToken.None).then(pagedResponse => {
            assert_1.default.strictEqual(1, pagedResponse.firstPage.length);
            const actual = pagedResponse.firstPage[0];
            assert_1.default.strictEqual(extensions_js_2.ExtensionType.User, actual.type);
            assert_1.default.strictEqual('expectedName', actual.name);
            assert_1.default.strictEqual('expectedDisplayName', actual.displayName);
            assert_1.default.strictEqual('expectedpublisher.expectedname', actual.identifier.id);
            assert_1.default.strictEqual('expectedPublisher', actual.publisher);
            assert_1.default.strictEqual('expectedPublisherDisplayName', actual.publisherDisplayName);
            assert_1.default.strictEqual('1.5.0', actual.version);
            assert_1.default.strictEqual('1.5.0', actual.latestVersion);
            assert_1.default.strictEqual('expectedDescription', actual.description);
            assert_1.default.strictEqual('uri:icon', actual.iconUrl);
            assert_1.default.strictEqual('fallback:icon', actual.iconUrlFallback);
            assert_1.default.strictEqual('uri:license', actual.licenseUrl);
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalled, actual.state);
            assert_1.default.strictEqual(1000, actual.installCount);
            assert_1.default.strictEqual(4, actual.rating);
            assert_1.default.strictEqual(100, actual.ratingCount);
            assert_1.default.strictEqual(false, actual.outdated);
            assert_1.default.deepStrictEqual(['pub.1', 'pub.2'], actual.dependencies);
        });
    });
    test('test for empty installed extensions', async () => {
        testObject = await aWorkbenchService();
        assert_1.default.deepStrictEqual([], testObject.local);
    });
    test('test for installed extensions', async () => {
        const expected1 = aLocalExtension('local1', {
            publisher: 'localPublisher1',
            version: '1.1.0',
            displayName: 'localDisplayName1',
            description: 'localDescription1',
            icon: 'localIcon1',
            extensionDependencies: ['pub.1', 'pub.2'],
        }, {
            type: extensions_js_2.ExtensionType.User,
            readmeUrl: 'localReadmeUrl1',
            changelogUrl: 'localChangelogUrl1',
            location: uri_js_1.URI.file('localPath1')
        });
        const expected2 = aLocalExtension('local2', {
            publisher: 'localPublisher2',
            version: '1.2.0',
            displayName: 'localDisplayName2',
            description: 'localDescription2',
        }, {
            type: extensions_js_2.ExtensionType.System,
            readmeUrl: 'localReadmeUrl2',
            changelogUrl: 'localChangelogUrl2',
        });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [expected1, expected2]);
        testObject = await aWorkbenchService();
        const actuals = testObject.local;
        assert_1.default.strictEqual(2, actuals.length);
        let actual = actuals[0];
        assert_1.default.strictEqual(extensions_js_2.ExtensionType.User, actual.type);
        assert_1.default.strictEqual('local1', actual.name);
        assert_1.default.strictEqual('localDisplayName1', actual.displayName);
        assert_1.default.strictEqual('localpublisher1.local1', actual.identifier.id);
        assert_1.default.strictEqual('localPublisher1', actual.publisher);
        assert_1.default.strictEqual('1.1.0', actual.version);
        assert_1.default.strictEqual('1.1.0', actual.latestVersion);
        assert_1.default.strictEqual('localDescription1', actual.description);
        assert_1.default.ok(actual.iconUrl === 'file:///localPath1/localIcon1' || actual.iconUrl === 'vscode-file://vscode-app/localPath1/localIcon1');
        assert_1.default.ok(actual.iconUrlFallback === undefined);
        assert_1.default.strictEqual(undefined, actual.licenseUrl);
        assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installed, actual.state);
        assert_1.default.strictEqual(undefined, actual.installCount);
        assert_1.default.strictEqual(undefined, actual.rating);
        assert_1.default.strictEqual(undefined, actual.ratingCount);
        assert_1.default.strictEqual(false, actual.outdated);
        assert_1.default.deepStrictEqual(['pub.1', 'pub.2'], actual.dependencies);
        actual = actuals[1];
        assert_1.default.strictEqual(extensions_js_2.ExtensionType.System, actual.type);
        assert_1.default.strictEqual('local2', actual.name);
        assert_1.default.strictEqual('localDisplayName2', actual.displayName);
        assert_1.default.strictEqual('localpublisher2.local2', actual.identifier.id);
        assert_1.default.strictEqual('localPublisher2', actual.publisher);
        assert_1.default.strictEqual('1.2.0', actual.version);
        assert_1.default.strictEqual('1.2.0', actual.latestVersion);
        assert_1.default.strictEqual('localDescription2', actual.description);
        assert_1.default.strictEqual(undefined, actual.licenseUrl);
        assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installed, actual.state);
        assert_1.default.strictEqual(undefined, actual.installCount);
        assert_1.default.strictEqual(undefined, actual.rating);
        assert_1.default.strictEqual(undefined, actual.ratingCount);
        assert_1.default.strictEqual(false, actual.outdated);
        assert_1.default.deepStrictEqual([], actual.dependencies);
    });
    test('test installed extensions get syncs with gallery', async () => {
        const local1 = aLocalExtension('local1', {
            publisher: 'localPublisher1',
            version: '1.1.0',
            displayName: 'localDisplayName1',
            description: 'localDescription1',
            icon: 'localIcon1',
            extensionDependencies: ['pub.1', 'pub.2'],
        }, {
            type: extensions_js_2.ExtensionType.User,
            readmeUrl: 'localReadmeUrl1',
            changelogUrl: 'localChangelogUrl1',
            location: uri_js_1.URI.file('localPath1')
        });
        const local2 = aLocalExtension('local2', {
            publisher: 'localPublisher2',
            version: '1.2.0',
            displayName: 'localDisplayName2',
            description: 'localDescription2',
        }, {
            type: extensions_js_2.ExtensionType.System,
            readmeUrl: 'localReadmeUrl2',
            changelogUrl: 'localChangelogUrl2',
        });
        const gallery1 = aGalleryExtension(local1.manifest.name, {
            identifier: local1.identifier,
            displayName: 'expectedDisplayName',
            version: '1.5.0',
            publisherId: 'expectedPublisherId',
            publisher: local1.manifest.publisher,
            publisherDisplayName: 'expectedPublisherDisplayName',
            description: 'expectedDescription',
            installCount: 1000,
            rating: 4,
            ratingCount: 100
        }, {
            dependencies: ['pub.1'],
        }, {
            manifest: { uri: 'uri:manifest', fallbackUri: 'fallback:manifest' },
            readme: { uri: 'uri:readme', fallbackUri: 'fallback:readme' },
            changelog: { uri: 'uri:changelog', fallbackUri: 'fallback:changlog' },
            download: { uri: 'uri:download', fallbackUri: 'fallback:download' },
            icon: { uri: 'uri:icon', fallbackUri: 'fallback:icon' },
            license: { uri: 'uri:license', fallbackUri: 'fallback:license' },
            repository: { uri: 'uri:repository', fallbackUri: 'fallback:repository' },
            signature: { uri: 'uri:signature', fallbackUri: 'fallback:signature' },
            coreTranslations: []
        });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local1, local2]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(gallery1));
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getCompatibleExtension', gallery1);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getExtensions', [gallery1]);
        testObject = await aWorkbenchService();
        await testObject.queryLocal();
        return event_js_1.Event.toPromise(testObject.onChange).then(() => {
            const actuals = testObject.local;
            assert_1.default.strictEqual(2, actuals.length);
            let actual = actuals[0];
            assert_1.default.strictEqual(extensions_js_2.ExtensionType.User, actual.type);
            assert_1.default.strictEqual('local1', actual.name);
            assert_1.default.strictEqual('expectedDisplayName', actual.displayName);
            assert_1.default.strictEqual('localpublisher1.local1', actual.identifier.id);
            assert_1.default.strictEqual('localPublisher1', actual.publisher);
            assert_1.default.strictEqual('1.1.0', actual.version);
            assert_1.default.strictEqual('1.5.0', actual.latestVersion);
            assert_1.default.strictEqual('expectedDescription', actual.description);
            assert_1.default.strictEqual('uri:icon', actual.iconUrl);
            assert_1.default.strictEqual('fallback:icon', actual.iconUrlFallback);
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installed, actual.state);
            assert_1.default.strictEqual('uri:license', actual.licenseUrl);
            assert_1.default.strictEqual(1000, actual.installCount);
            assert_1.default.strictEqual(4, actual.rating);
            assert_1.default.strictEqual(100, actual.ratingCount);
            assert_1.default.strictEqual(true, actual.outdated);
            assert_1.default.deepStrictEqual(['pub.1'], actual.dependencies);
            actual = actuals[1];
            assert_1.default.strictEqual(extensions_js_2.ExtensionType.System, actual.type);
            assert_1.default.strictEqual('local2', actual.name);
            assert_1.default.strictEqual('localDisplayName2', actual.displayName);
            assert_1.default.strictEqual('localpublisher2.local2', actual.identifier.id);
            assert_1.default.strictEqual('localPublisher2', actual.publisher);
            assert_1.default.strictEqual('1.2.0', actual.version);
            assert_1.default.strictEqual('1.2.0', actual.latestVersion);
            assert_1.default.strictEqual('localDescription2', actual.description);
            assert_1.default.strictEqual(undefined, actual.licenseUrl);
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installed, actual.state);
            assert_1.default.strictEqual(undefined, actual.installCount);
            assert_1.default.strictEqual(undefined, actual.rating);
            assert_1.default.strictEqual(undefined, actual.ratingCount);
            assert_1.default.strictEqual(false, actual.outdated);
            assert_1.default.deepStrictEqual([], actual.dependencies);
        });
    });
    test('test extension state computation', async () => {
        const gallery = aGalleryExtension('gallery1');
        testObject = await aWorkbenchService();
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(gallery));
        return testObject.queryGallery(cancellation_js_1.CancellationToken.None).then(page => {
            const extension = page.firstPage[0];
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalled, extension.state);
            const identifier = gallery.identifier;
            // Installing
            installEvent.fire({ identifier, source: gallery, profileLocation: null });
            const local = testObject.local;
            assert_1.default.strictEqual(1, local.length);
            const actual = local[0];
            assert_1.default.strictEqual(`${gallery.publisher}.${gallery.name}`, actual.identifier.id);
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installing, actual.state);
            // Installed
            didInstallEvent.fire([{ identifier, source: gallery, operation: extensionManagement_js_1.InstallOperation.Install, local: aLocalExtension(gallery.name, gallery, { identifier }), profileLocation: null }]);
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Installed, actual.state);
            assert_1.default.strictEqual(1, testObject.local.length);
            testObject.uninstall(actual);
            // Uninstalling
            uninstallEvent.fire({ identifier, profileLocation: null });
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalling, actual.state);
            // Uninstalled
            didUninstallEvent.fire({ identifier, profileLocation: null });
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalled, actual.state);
            assert_1.default.strictEqual(0, testObject.local.length);
        });
    });
    test('test extension doesnot show outdated for system extensions', async () => {
        const local = aLocalExtension('a', { version: '1.0.1' }, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(aGalleryExtension(local.manifest.name, { identifier: local.identifier, version: '1.0.2' })));
        testObject = await aWorkbenchService();
        await testObject.queryLocal();
        assert_1.default.ok(!testObject.local[0].outdated);
    });
    test('test canInstall returns false for extensions with out gallery', async () => {
        const local = aLocalExtension('a', { version: '1.0.1' }, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        testObject = await aWorkbenchService();
        const target = testObject.local[0];
        testObject.uninstall(target);
        uninstallEvent.fire({ identifier: local.identifier, profileLocation: null });
        didUninstallEvent.fire({ identifier: local.identifier, profileLocation: null });
        assert_1.default.ok(await testObject.canInstall(target) !== true);
    });
    test('test canInstall returns false for a system extension', async () => {
        const local = aLocalExtension('a', { version: '1.0.1' }, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(aGalleryExtension(local.manifest.name, { identifier: local.identifier })));
        testObject = await aWorkbenchService();
        const target = testObject.local[0];
        assert_1.default.ok(await testObject.canInstall(target) !== true);
    });
    test('test canInstall returns true for extensions with gallery', async () => {
        const local = aLocalExtension('a', { version: '1.0.1' }, { type: extensions_js_2.ExtensionType.User });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        const gallery = aGalleryExtension(local.manifest.name, { identifier: local.identifier });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(gallery));
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getCompatibleExtension', gallery);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getExtensions', [gallery]);
        testObject = await aWorkbenchService();
        const target = testObject.local[0];
        await event_js_1.Event.toPromise(event_js_1.Event.filter(testObject.onChange, e => !!e?.gallery));
        assert_1.default.equal(await testObject.canInstall(target), true);
    });
    test('test onchange event is triggered while installing', async () => {
        const gallery = aGalleryExtension('gallery1');
        testObject = await aWorkbenchService();
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(gallery));
        const page = await testObject.queryGallery(cancellation_js_1.CancellationToken.None);
        const extension = page.firstPage[0];
        assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalled, extension.state);
        installEvent.fire({ identifier: gallery.identifier, source: gallery, profileLocation: null });
        const promise = event_js_1.Event.toPromise(testObject.onChange);
        // Installed
        didInstallEvent.fire([{ identifier: gallery.identifier, source: gallery, operation: extensionManagement_js_1.InstallOperation.Install, local: aLocalExtension(gallery.name, gallery, gallery), profileLocation: null }]);
        await promise;
    });
    test('test onchange event is triggered when installation is finished', async () => {
        const gallery = aGalleryExtension('gallery1');
        testObject = await aWorkbenchService();
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(gallery));
        const target = sinon.spy();
        return testObject.queryGallery(cancellation_js_1.CancellationToken.None).then(page => {
            const extension = page.firstPage[0];
            assert_1.default.strictEqual(extensions_js_1.ExtensionState.Uninstalled, extension.state);
            disposableStore.add(testObject.onChange(target));
            // Installing
            installEvent.fire({ identifier: gallery.identifier, source: gallery, profileLocation: null });
            assert_1.default.ok(target.calledOnce);
        });
    });
    test('test onchange event is triggered while uninstalling', async () => {
        const local = aLocalExtension('a', {}, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        testObject = await aWorkbenchService();
        const target = sinon.spy();
        testObject.uninstall(testObject.local[0]);
        disposableStore.add(testObject.onChange(target));
        uninstallEvent.fire({ identifier: local.identifier, profileLocation: null });
        assert_1.default.ok(target.calledOnce);
    });
    test('test onchange event is triggered when uninstalling is finished', async () => {
        const local = aLocalExtension('a', {}, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        testObject = await aWorkbenchService();
        const target = sinon.spy();
        testObject.uninstall(testObject.local[0]);
        uninstallEvent.fire({ identifier: local.identifier, profileLocation: null });
        disposableStore.add(testObject.onChange(target));
        didUninstallEvent.fire({ identifier: local.identifier, profileLocation: null });
        assert_1.default.ok(target.calledOnce);
    });
    test('test uninstalled extensions are always enabled', async () => {
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            testObject = await aWorkbenchService();
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(aGalleryExtension('a')));
            return testObject.queryGallery(cancellation_js_1.CancellationToken.None).then(pagedResponse => {
                const actual = pagedResponse.firstPage[0];
                assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test enablement state installed enabled extension', async () => {
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [aLocalExtension('a')]);
            testObject = await aWorkbenchService();
            const actual = testObject.local[0];
            assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
        });
    });
    test('test workspace disabled extension', async () => {
        const extensionA = aLocalExtension('a');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('d')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('e')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA]);
            testObject = await aWorkbenchService();
            const actual = testObject.local[0];
            assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledWorkspace);
        });
    });
    test('test globally disabled extension', async () => {
        const localExtension = aLocalExtension('a');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('d')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [localExtension]);
            testObject = await aWorkbenchService();
            const actual = testObject.local[0];
            assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
        });
    });
    test('test enablement state is updated for user extensions', async () => {
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [aLocalExtension('a')]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledWorkspace)
                .then(() => {
                const actual = testObject.local[0];
                assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledWorkspace);
            });
        });
    });
    test('test enable extension globally when extension is disabled for workspace', async () => {
        const localExtension = aLocalExtension('a');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [localExtension]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                const actual = testObject.local[0];
                assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test disable extension globally', async () => {
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [aLocalExtension('a')]);
        testObject = await aWorkbenchService();
        return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => {
            const actual = testObject.local[0];
            assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
        });
    });
    test('test system extensions can be disabled', async () => {
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [aLocalExtension('a', {}, { type: extensions_js_2.ExtensionType.System })]);
        testObject = await aWorkbenchService();
        return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => {
            const actual = testObject.local[0];
            assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
        });
    });
    test('test enablement state is updated on change from outside', async () => {
        const localExtension = aLocalExtension('a');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [localExtension]);
            testObject = await aWorkbenchService();
            return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                const actual = testObject.local[0];
                assert_1.default.strictEqual(actual.enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable extension with dependencies disable only itself', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test disable extension pack disables the pack', async () => {
        const extensionA = aLocalExtension('a', { extensionPack: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable extension pack disable all', async () => {
        const extensionA = aLocalExtension('a', { extensionPack: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable extension fails if extension is a dependent of other', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        instantiationService.stub(notification_js_1.INotificationService, {
            prompt(severity, message, choices, options) {
                options.onCancel();
                return null;
            }
        });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[1], extensionManagement_js_2.EnablementState.DisabledGlobally).then(() => assert_1.default.fail('Should fail'), error => assert_1.default.ok(true));
        });
    });
    test('test disable extension disables all dependents when chosen to disable all', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        instantiationService.stub(dialogs_js_1.IDialogService, {
            prompt() {
                return Promise.resolve({ result: true });
            }
        });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            await testObject.setEnablement(testObject.local[1], extensionManagement_js_2.EnablementState.DisabledGlobally);
            assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
        });
    });
    test('test disable extension when extension is part of a pack', async () => {
        const extensionA = aLocalExtension('a', { extensionPack: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[1], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable both dependency and dependent do not promot and do not fail', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            const target = sinon.spy();
            testObject = await aWorkbenchService();
            return testObject.setEnablement([testObject.local[1], testObject.local[0]], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.ok(!target.called);
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test enable both dependency and dependent do not promot and do not fail', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            const target = sinon.spy();
            testObject = await aWorkbenchService();
            return testObject.setEnablement([testObject.local[1], testObject.local[0]], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                assert_1.default.ok(!target.called);
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test disable extension does not fail if its dependency is a dependent of other but chosen to disable only itself', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c', { extensionDependencies: ['pub.b'] });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable extension if its dependency is a dependent of other disabled extension', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c', { extensionDependencies: ['pub.b'] });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
            });
        });
    });
    test('test disable extension if its dependencys dependency is itself', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b', { extensionDependencies: ['pub.a'] });
        const extensionC = aLocalExtension('c');
        instantiationService.stub(notification_js_1.INotificationService, {
            prompt(severity, message, choices, options) {
                options.onCancel();
                return null;
            }
        });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => assert_1.default.fail('An extension with dependent should not be disabled'), () => null);
        });
    });
    test('test disable extension if its dependency is dependent and is disabled', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c', { extensionDependencies: ['pub.b'] });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally));
        });
    });
    test('test disable extension with cyclic dependencies', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b', { extensionDependencies: ['pub.c'] });
        const extensionC = aLocalExtension('c', { extensionDependencies: ['pub.a'] });
        instantiationService.stub(notification_js_1.INotificationService, {
            prompt(severity, message, choices, options) {
                options.onCancel();
                return null;
            }
        });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => assert_1.default.fail('An extension with dependent should not be disabled'), () => null);
        });
    });
    test('test enable extension with dependencies enable all', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test enable extension with dependencies does not prompt if dependency is enabled already', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            const target = sinon.spy();
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                assert_1.default.ok(!target.called);
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test enable extension with dependency does not prompt if both are enabled', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b');
        const extensionC = aLocalExtension('c');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            const target = sinon.spy();
            testObject = await aWorkbenchService();
            return testObject.setEnablement([testObject.local[1], testObject.local[0]], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                assert_1.default.ok(!target.called);
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test enable extension with cyclic dependencies', async () => {
        const extensionA = aLocalExtension('a', { extensionDependencies: ['pub.b'] });
        const extensionB = aLocalExtension('b', { extensionDependencies: ['pub.c'] });
        const extensionC = aLocalExtension('c', { extensionDependencies: ['pub.a'] });
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionA], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionB], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([extensionC], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extensionA, extensionB, extensionC]);
            testObject = await aWorkbenchService();
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.EnabledGlobally)
                .then(() => {
                assert_1.default.strictEqual(testObject.local[0].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
                assert_1.default.strictEqual(testObject.local[1].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
                assert_1.default.strictEqual(testObject.local[2].enablementState, extensionManagement_js_2.EnablementState.EnabledGlobally);
            });
        });
    });
    test('test change event is fired when disablement flags are changed', async () => {
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [aLocalExtension('a')]);
            testObject = await aWorkbenchService();
            const target = sinon.spy();
            disposableStore.add(testObject.onChange(target));
            return testObject.setEnablement(testObject.local[0], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => assert_1.default.ok(target.calledOnce));
        });
    });
    test('test change event is fired when disablement flags are changed from outside', async () => {
        const localExtension = aLocalExtension('a');
        return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('c')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([aLocalExtension('b')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(async () => {
            instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [localExtension]);
            testObject = await aWorkbenchService();
            const target = sinon.spy();
            disposableStore.add(testObject.onChange(target));
            return instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledGlobally)
                .then(() => assert_1.default.ok(target.calledOnce));
        });
    });
    test('test updating an extension does not re-eanbles it when disabled globally', async () => {
        testObject = await aWorkbenchService();
        const local = aLocalExtension('pub.a');
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([local], extensionManagement_js_2.EnablementState.DisabledGlobally);
        didInstallEvent.fire([{ local, identifier: local.identifier, operation: extensionManagement_js_1.InstallOperation.Update, profileLocation: null }]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('test updating an extension does not re-eanbles it when workspace disabled', async () => {
        testObject = await aWorkbenchService();
        const local = aLocalExtension('pub.a');
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([local], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        didInstallEvent.fire([{ local, identifier: local.identifier, operation: extensionManagement_js_1.InstallOperation.Update, profileLocation: null }]);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [local]);
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledWorkspace);
    });
    test('test user extension is preferred when the same extension exists as system and user extension', async () => {
        testObject = await aWorkbenchService();
        const userExtension = aLocalExtension('pub.a');
        const systemExtension = aLocalExtension('pub.a', {}, { type: extensions_js_2.ExtensionType.System });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [systemExtension, userExtension]);
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, userExtension);
    });
    test('test user extension is disabled when the same extension exists as system and user extension and system extension is disabled', async () => {
        testObject = await aWorkbenchService();
        const systemExtension = aLocalExtension('pub.a', {}, { type: extensions_js_2.ExtensionType.System });
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([systemExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        const userExtension = aLocalExtension('pub.a');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [systemExtension, userExtension]);
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, userExtension);
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('Test local ui extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['ui'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local workspace extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local web extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['web'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local ui,workspace extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['ui', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local workspace,ui extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['workspace', 'ui'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local ui,workspace,web extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['ui', 'workspace', 'web'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local ui,web,workspace extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['ui', 'web', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local web,ui,workspace extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['web', 'ui', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local web,workspace,ui extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['web', 'workspace', 'ui'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local workspace,web,ui extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['workspace', 'web', 'ui'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local workspace,ui,web extension is chosen if it exists only in local server', async () => {
        // multi server setup
        const extensionKind = ['workspace', 'ui', 'web'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local UI extension is chosen if it exists in both servers', async () => {
        // multi server setup
        const extensionKind = ['ui'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test local ui,workspace extension is chosen if it exists in both servers', async () => {
        // multi server setup
        const extensionKind = ['ui', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test remote workspace extension is chosen if it exists in remote server', async () => {
        // multi server setup
        const extensionKind = ['workspace'];
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService(), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, remoteExtension);
    });
    test('Test remote workspace extension is chosen if it exists in both servers', async () => {
        // multi server setup
        const extensionKind = ['workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, remoteExtension);
    });
    test('Test remote workspace extension is chosen if it exists in both servers and local is disabled', async () => {
        // multi server setup
        const extensionKind = ['workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([remoteExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, remoteExtension);
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('Test remote workspace extension is chosen if it exists in both servers and remote is disabled in workspace', async () => {
        // multi server setup
        const extensionKind = ['workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([remoteExtension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, remoteExtension);
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledWorkspace);
    });
    test('Test local ui, workspace extension is chosen if it exists in both servers and local is disabled', async () => {
        // multi server setup
        const extensionKind = ['ui', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('Test local ui, workspace extension is chosen if it exists in both servers and local is disabled in workspace', async () => {
        // multi server setup
        const extensionKind = ['ui', 'workspace'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        await instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionEnablementService).setEnablement([localExtension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
        assert_1.default.strictEqual(actual[0].enablementState, extensionManagement_js_2.EnablementState.DisabledWorkspace);
    });
    test('Test local web extension is chosen if it exists in both servers', async () => {
        // multi server setup
        const extensionKind = ['web'];
        const localExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([localExtension]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, localExtension);
    });
    test('Test remote web extension is chosen if it exists only in remote', async () => {
        // multi server setup
        const extensionKind = ['web'];
        const remoteExtension = aLocalExtension('a', { extensionKind }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const extensionManagementServerService = aMultiExtensionManagementServerService(instantiationService, createExtensionManagementService([]), createExtensionManagementService([remoteExtension]));
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, extensionManagementServerService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        testObject = await aWorkbenchService();
        const actual = await testObject.queryLocal();
        assert_1.default.strictEqual(actual.length, 1);
        assert_1.default.strictEqual(actual[0].local, remoteExtension);
    });
    test('Test disable autoupdate for extension when auto update is enabled for all', async () => {
        const extension1 = aLocalExtension('a');
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], false);
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), ['pub.a']);
    });
    test('Test disable autoupdate for extension when auto update is enabled for enabled extensions', async () => {
        stubConfiguration('onlyEnabledExtensions');
        const extension1 = aLocalExtension('a');
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], false);
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), ['pub.a']);
    });
    test('Test enable autoupdate for extension when auto update is enabled for all', async () => {
        const extension1 = aLocalExtension('a');
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], false);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], true);
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, undefined);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
    });
    test('Test enable autoupdate for pinned extension when auto update is enabled', async () => {
        const extension1 = aLocalExtension('a', undefined, { pinned: true });
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, true);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], true);
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, false);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, undefined);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
    });
    test('Test updateAutoUpdateEnablementFor throws error when auto update is disabled', async () => {
        stubConfiguration(false);
        const extension1 = aLocalExtension('a');
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        testObject = await aWorkbenchService();
        try {
            await testObject.updateAutoUpdateEnablementFor(testObject.local[0], true);
            assert_1.default.fail('error expected');
        }
        catch (error) {
            // expected
        }
    });
    test('Test updateAutoUpdateEnablementFor throws error for publisher when auto update is enabled', async () => {
        const extension1 = aLocalExtension('a');
        const extension2 = aLocalExtension('b');
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        testObject = await aWorkbenchService();
        try {
            await testObject.updateAutoUpdateEnablementFor(testObject.local[0].publisher, true);
            assert_1.default.fail('error expected');
        }
        catch (error) {
            // expected
        }
    });
    test('Test enable autoupdate for extension when auto update is disabled', async () => {
        stubConfiguration(false);
        const extension1 = aLocalExtension('a', undefined, { pinned: true });
        const extension2 = aLocalExtension('b', undefined, { pinned: true });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, true);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, true);
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], true);
        assert_1.default.strictEqual(testObject.local[0].local?.pinned, true);
        assert_1.default.strictEqual(testObject.local[1].local?.pinned, true);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), ['pub.a']);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
    });
    test('Test reset autoupdate extensions state when auto update is disabled', async () => {
        instantiationService.stub(dialogs_js_1.IDialogService, {
            confirm: () => Promise.resolve({ confirmed: true })
        });
        const extension1 = aLocalExtension('a', undefined, { pinned: true });
        const extension2 = aLocalExtension('b', undefined, { pinned: true });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], false);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), ['pub.a']);
        await testObject.updateAutoUpdateForAllExtensions(false);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
    });
    test('Test reset autoupdate extensions state when auto update is enabled', async () => {
        stubConfiguration(false);
        instantiationService.stub(dialogs_js_1.IDialogService, {
            confirm: () => Promise.resolve({ confirmed: true })
        });
        const extension1 = aLocalExtension('a', undefined, { pinned: true });
        const extension2 = aLocalExtension('b', undefined, { pinned: true });
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', [extension1, extension2]);
        instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, 'updateMetadata', (local, metadata) => {
            local.pinned = !!metadata.pinned;
            return local;
        });
        testObject = await aWorkbenchService();
        await testObject.updateAutoUpdateEnablementFor(testObject.local[0], true);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), ['pub.a']);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
        await testObject.updateAutoUpdateForAllExtensions(true);
        assert_1.default.deepStrictEqual(testObject.getEnabledAutoUpdateExtensions(), []);
        assert_1.default.deepStrictEqual(testObject.getDisabledAutoUpdateExtensions(), []);
    });
    async function aWorkbenchService() {
        const workbenchService = disposableStore.add(instantiationService.createInstance(extensionsWorkbenchService_js_1.ExtensionsWorkbenchService));
        await workbenchService.queryLocal();
        return workbenchService;
    }
    function stubConfiguration(autoUpdateValue, autoCheckUpdatesValue) {
        const values = {
            [extensions_js_1.AutoUpdateConfigurationKey]: autoUpdateValue ?? true,
            [extensions_js_1.AutoCheckUpdatesConfigurationKey]: autoCheckUpdatesValue ?? true
        };
        const emitter = disposableStore.add(new event_js_1.Emitter());
        instantiationService.stub(configuration_js_1.IConfigurationService, {
            onDidChangeConfiguration: emitter.event,
            getValue: (key) => {
                return key ? values[key] : undefined;
            },
            updateValue: async (key, value) => {
                values[key] = value;
                emitter.fire({
                    affectedKeys: new Set([key]),
                    source: configuration_js_1.ConfigurationTarget.USER,
                    change: { keys: [], overrides: [] },
                    affectsConfiguration(configuration, overrides) {
                        return true;
                    },
                });
            },
            inspect: (key) => {
                return {};
            }
        });
    }
    function aLocalExtension(name = 'someext', manifest = {}, properties = {}) {
        manifest = { name, publisher: 'pub', version: '1.0.0', ...manifest };
        properties = {
            type: extensions_js_2.ExtensionType.User,
            location: uri_js_1.URI.file(`pub.${name}`),
            identifier: { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(manifest.publisher, manifest.name) },
            ...properties,
            isValid: properties.isValid ?? true,
        };
        return Object.create({ manifest, ...properties });
    }
    const noAssets = {
        changelog: null,
        download: null,
        icon: null,
        license: null,
        manifest: null,
        readme: null,
        repository: null,
        signature: null,
        coreTranslations: []
    };
    function aGalleryExtension(name, properties = {}, galleryExtensionProperties = {}, assets = noAssets) {
        const targetPlatform = (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch);
        const galleryExtension = Object.create({ name, publisher: 'pub', version: '1.0.0', allTargetPlatforms: [targetPlatform], properties: {}, assets: {}, isSigned: true, ...properties });
        galleryExtension.properties = { ...galleryExtension.properties, dependencies: [], targetPlatform, ...galleryExtensionProperties };
        galleryExtension.assets = { ...galleryExtension.assets, ...assets };
        galleryExtension.identifier = { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(galleryExtension.publisher, galleryExtension.name), uuid: (0, uuid_js_1.generateUuid)() };
        return galleryExtension;
    }
    function aPage(...objects) {
        return { firstPage: objects, total: objects.length, pageSize: objects.length, getPage: () => null };
    }
    function aMultiExtensionManagementServerService(instantiationService, localExtensionManagementService, remoteExtensionManagementService) {
        const localExtensionManagementServer = {
            id: 'vscode-local',
            label: 'local',
            extensionManagementService: localExtensionManagementService || createExtensionManagementService(),
        };
        const remoteExtensionManagementServer = {
            id: 'vscode-remote',
            label: 'remote',
            extensionManagementService: remoteExtensionManagementService || createExtensionManagementService(),
        };
        return (0, extensionEnablementService_test_js_1.anExtensionManagementServerService)(localExtensionManagementServer, remoteExtensionManagementServer, null);
    }
    function createExtensionManagementService(installed = []) {
        return {
            onInstallExtension: event_js_1.Event.None,
            onDidInstallExtensions: event_js_1.Event.None,
            onUninstallExtension: event_js_1.Event.None,
            onDidUninstallExtension: event_js_1.Event.None,
            onDidChangeProfile: event_js_1.Event.None,
            onDidUpdateExtensionMetadata: event_js_1.Event.None,
            onProfileAwareDidInstallExtensions: event_js_1.Event.None,
            getInstalled: () => Promise.resolve(installed),
            installFromGallery: (extension) => Promise.reject(new Error('not supported')),
            updateMetadata: async (local, metadata, profileLocation) => {
                local.identifier.uuid = metadata.id;
                local.publisherDisplayName = metadata.publisherDisplayName;
                local.publisherId = metadata.publisherId;
                return local;
            },
            getTargetPlatform: async () => (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch),
            async getExtensionsControlManifest() { return { malicious: [], deprecated: {}, search: [], publisherMapping: {} }; },
            async resetPinnedStateForAllUserExtensions(pinned) { }
        };
    }
});
