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
const uuid = __importStar(require("../../../../../base/common/uuid.js"));
const extensionManagement_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagement_js_2 = require("../../../../services/extensionManagement/common/extensionManagement.js");
const extensionGalleryService_js_1 = require("../../../../../platform/extensionManagement/common/extensionGalleryService.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const event_js_1 = require("../../../../../base/common/event.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const workbenchTestServices_js_3 = require("../../../../test/electron-browser/workbenchTestServices.js");
const testNotificationService_js_1 = require("../../../../../platform/notification/test/common/testNotificationService.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const extensionManagementUtil_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const environment_js_1 = require("../../../../../platform/environment/common/environment.js");
const extensions_js_1 = require("../../common/extensions.js");
const extensionEnablementService_test_js_1 = require("../../../../services/extensionManagement/test/browser/extensionEnablementService.test.js");
const url_js_1 = require("../../../../../platform/url/common/url.js");
const model_js_1 = require("../../../../../editor/common/services/model.js");
const lifecycle_js_1 = require("../../../../services/lifecycle/common/lifecycle.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const urlService_js_1 = require("../../../../../platform/url/common/urlService.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const extensions_js_2 = require("../../../../../platform/extensions/common/extensions.js");
const services_js_1 = require("../../../../../platform/ipc/electron-browser/services.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const productService_js_1 = require("../../../../../platform/product/common/productService.js");
const extensionRecommendationsService_js_1 = require("../../browser/extensionRecommendationsService.js");
const workspaceTagsService_js_1 = require("../../../tags/browser/workspaceTagsService.js");
const workspaceTags_js_1 = require("../../../tags/common/workspaceTags.js");
const extensionsWorkbenchService_js_1 = require("../../browser/extensionsWorkbenchService.js");
const extensions_js_3 = require("../../../../services/extensions/common/extensions.js");
const workspaceExtensionsConfig_js_1 = require("../../../../services/extensionRecommendations/common/workspaceExtensionsConfig.js");
const extensionRecommendations_js_1 = require("../../../../services/extensionRecommendations/common/extensionRecommendations.js");
const extensionIgnoredRecommendationsService_js_1 = require("../../../../services/extensionRecommendations/common/extensionIgnoredRecommendationsService.js");
const extensionRecommendations_js_2 = require("../../../../../platform/extensionRecommendations/common/extensionRecommendations.js");
const extensionRecommendationNotificationService_js_1 = require("../../browser/extensionRecommendationNotificationService.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const inMemoryFilesystemProvider_js_1 = require("../../../../../platform/files/common/inMemoryFilesystemProvider.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const platform_js_1 = require("../../../../../base/common/platform.js");
const process_js_1 = require("../../../../../base/common/process.js");
const timeTravelScheduler_js_1 = require("../../../../../base/test/common/timeTravelScheduler.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const lifecycle_js_2 = require("../../../../../base/common/lifecycle.js");
const async_js_1 = require("../../../../../base/common/async.js");
const update_js_1 = require("../../../../../platform/update/common/update.js");
const uriIdentity_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../../../../platform/uriIdentity/common/uriIdentityService.js");
const ROOT = uri_js_1.URI.file('tests').with({ scheme: 'vscode-tests' });
const mockExtensionGallery = [
    aGalleryExtension('MockExtension1', {
        displayName: 'Mock Extension 1',
        version: '1.5',
        publisherId: 'mockPublisher1Id',
        publisher: 'mockPublisher1',
        publisherDisplayName: 'Mock Publisher 1',
        description: 'Mock Description',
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
    }),
    aGalleryExtension('MockExtension2', {
        displayName: 'Mock Extension 2',
        version: '1.5',
        publisherId: 'mockPublisher2Id',
        publisher: 'mockPublisher2',
        publisherDisplayName: 'Mock Publisher 2',
        description: 'Mock Description',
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
    })
];
const mockExtensionLocal = [
    {
        type: extensions_js_2.ExtensionType.User,
        identifier: mockExtensionGallery[0].identifier,
        manifest: {
            name: mockExtensionGallery[0].name,
            publisher: mockExtensionGallery[0].publisher,
            version: mockExtensionGallery[0].version
        },
        metadata: null,
        path: 'somepath',
        readmeUrl: 'some readmeUrl',
        changelogUrl: 'some changelogUrl'
    },
    {
        type: extensions_js_2.ExtensionType.User,
        identifier: mockExtensionGallery[1].identifier,
        manifest: {
            name: mockExtensionGallery[1].name,
            publisher: mockExtensionGallery[1].publisher,
            version: mockExtensionGallery[1].version
        },
        metadata: null,
        path: 'somepath',
        readmeUrl: 'some readmeUrl',
        changelogUrl: 'some changelogUrl'
    }
];
const mockTestData = {
    recommendedExtensions: [
        'mockPublisher1.mockExtension1',
        'MOCKPUBLISHER2.mockextension2',
        'badlyformattedextension',
        'MOCKPUBLISHER2.mockextension2',
        'unknown.extension'
    ],
    validRecommendedExtensions: [
        'mockPublisher1.mockExtension1',
        'MOCKPUBLISHER2.mockextension2'
    ]
};
function aPage(...objects) {
    return { firstPage: objects, total: objects.length, pageSize: objects.length, getPage: () => null };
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
    const galleryExtension = Object.create({ name, publisher: 'pub', version: '1.0.0', allTargetPlatforms: [targetPlatform], properties: {}, assets: {}, ...properties });
    galleryExtension.properties = { ...galleryExtension.properties, dependencies: [], targetPlatform, ...galleryExtensionProperties };
    galleryExtension.assets = { ...galleryExtension.assets, ...assets };
    galleryExtension.identifier = { id: (0, extensionManagementUtil_js_1.getGalleryExtensionId)(galleryExtension.publisher, galleryExtension.name), uuid: uuid.generateUuid() };
    return galleryExtension;
}
suite('ExtensionRecommendationsService Test', () => {
    let disposableStore;
    let workspaceService;
    let instantiationService;
    let testConfigurationService;
    let testObject;
    let prompted;
    let promptedEmitter;
    let onModelAddedEvent;
    teardown(async () => {
        disposableStore.dispose();
        await (0, async_js_1.timeout)(0); // allow for async disposables to complete
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    setup(() => {
        disposableStore = new lifecycle_js_2.DisposableStore();
        instantiationService = disposableStore.add(new instantiationServiceMock_js_1.TestInstantiationService());
        promptedEmitter = disposableStore.add(new event_js_1.Emitter());
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, extensionGalleryService_js_1.ExtensionGalleryService);
        instantiationService.stub(services_js_1.ISharedProcessService, workbenchTestServices_js_3.TestSharedProcessService);
        instantiationService.stub(lifecycle_js_1.ILifecycleService, disposableStore.add(new workbenchTestServices_js_1.TestLifecycleService()));
        testConfigurationService = new testConfigurationService_js_1.TestConfigurationService();
        instantiationService.stub(configuration_js_1.IConfigurationService, testConfigurationService);
        instantiationService.stub(productService_js_1.IProductService, workbenchTestServices_js_2.TestProductService);
        instantiationService.stub(log_js_1.ILogService, log_js_1.NullLogService);
        const fileService = new fileService_js_1.FileService(instantiationService.get(log_js_1.ILogService));
        instantiationService.stub(files_js_1.IFileService, disposableStore.add(fileService));
        const fileSystemProvider = disposableStore.add(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider());
        disposableStore.add(fileService.registerProvider(ROOT.scheme, fileSystemProvider));
        instantiationService.stub(uriIdentity_js_1.IUriIdentityService, disposableStore.add(new uriIdentityService_js_1.UriIdentityService(instantiationService.get(files_js_1.IFileService))));
        instantiationService.stub(notification_js_1.INotificationService, new testNotificationService_js_1.TestNotificationService());
        instantiationService.stub(contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService());
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionManagementService, {
            onInstallExtension: event_js_1.Event.None,
            onDidInstallExtensions: event_js_1.Event.None,
            onUninstallExtension: event_js_1.Event.None,
            onDidUninstallExtension: event_js_1.Event.None,
            onDidUpdateExtensionMetadata: event_js_1.Event.None,
            onDidChangeProfile: event_js_1.Event.None,
            onProfileAwareDidInstallExtensions: event_js_1.Event.None,
            async getInstalled() { return []; },
            async canInstall() { return true; },
            async getExtensionsControlManifest() { return { malicious: [], deprecated: {}, search: [], publisherMapping: {} }; },
            async getTargetPlatform() { return (0, extensionManagement_js_1.getTargetPlatform)(platform_js_1.platform, process_js_1.arch); },
        });
        instantiationService.stub(extensions_js_3.IExtensionService, {
            onDidChangeExtensions: event_js_1.Event.None,
            extensions: [],
            async whenInstalledExtensionsRegistered() { return true; }
        });
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionEnablementService, disposableStore.add(new extensionEnablementService_test_js_1.TestExtensionEnablementService(instantiationService)));
        instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        instantiationService.stub(url_js_1.IURLService, urlService_js_1.NativeURLService);
        instantiationService.stub(workspaceTags_js_1.IWorkspaceTagsService, new workspaceTagsService_js_1.NoOpWorkspaceTagsService());
        instantiationService.stub(storage_js_1.IStorageService, disposableStore.add(new workbenchTestServices_js_2.TestStorageService()));
        instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
        instantiationService.stub(productService_js_1.IProductService, {
            extensionRecommendations: {
                'ms-python.python': {
                    onFileOpen: [
                        {
                            'pathGlob': '{**/*.py}',
                            important: true
                        }
                    ]
                },
                'ms-vscode.PowerShell': {
                    onFileOpen: [
                        {
                            'pathGlob': '{**/*.ps,**/*.ps1}',
                            important: true
                        }
                    ]
                },
                'ms-dotnettools.csharp': {
                    onFileOpen: [
                        {
                            'pathGlob': '{**/*.cs,**/project.json,**/global.json,**/*.csproj,**/*.sln,**/appsettings.json}',
                        }
                    ]
                },
                'msjsdiag.debugger-for-chrome': {
                    onFileOpen: [
                        {
                            'pathGlob': '{**/*.ts,**/*.tsx,**/*.js,**/*.jsx,**/*.es6,**/*.mjs,**/*.cjs,**/.babelrc}',
                        }
                    ]
                },
                'lukehoban.Go': {
                    onFileOpen: [
                        {
                            'pathGlob': '**/*.go',
                        }
                    ]
                }
            },
        });
        instantiationService.stub(update_js_1.IUpdateService, { onStateChange: event_js_1.Event.None, state: update_js_1.State.Uninitialized });
        instantiationService.set(extensions_js_1.IExtensionsWorkbenchService, disposableStore.add(instantiationService.createInstance(extensionsWorkbenchService_js_1.ExtensionsWorkbenchService)));
        instantiationService.stub(extensionManagement_js_1.IExtensionTipsService, disposableStore.add(instantiationService.createInstance(workbenchTestServices_js_3.TestExtensionTipsService)));
        onModelAddedEvent = new event_js_1.Emitter();
        instantiationService.stub(environment_js_1.IEnvironmentService, {});
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', []);
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, 'isEnabled', true);
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'query', aPage(...mockExtensionGallery));
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionGalleryService, 'getExtensions', mockExtensionGallery);
        prompted = false;
        class TestNotificationService2 extends testNotificationService_js_1.TestNotificationService {
            prompt(severity, message, choices, options) {
                prompted = true;
                promptedEmitter.fire();
                return super.prompt(severity, message, choices, options);
            }
        }
        instantiationService.stub(notification_js_1.INotificationService, new TestNotificationService2());
        testConfigurationService.setUserConfiguration(extensions_js_1.ConfigurationKey, { ignoreRecommendations: false });
        instantiationService.stub(model_js_1.IModelService, {
            getModels() { return []; },
            onModelAdded: onModelAddedEvent.event
        });
    });
    function setUpFolderWorkspace(folderName, recommendedExtensions, ignoredRecommendations = []) {
        return setUpFolder(folderName, recommendedExtensions, ignoredRecommendations);
    }
    async function setUpFolder(folderName, recommendedExtensions, ignoredRecommendations = []) {
        const fileService = instantiationService.get(files_js_1.IFileService);
        const folderDir = (0, resources_js_1.joinPath)(ROOT, folderName);
        const workspaceSettingsDir = (0, resources_js_1.joinPath)(folderDir, '.vscode');
        await fileService.createFolder(workspaceSettingsDir);
        const configPath = (0, resources_js_1.joinPath)(workspaceSettingsDir, 'extensions.json');
        await fileService.writeFile(configPath, buffer_js_1.VSBuffer.fromString(JSON.stringify({
            'recommendations': recommendedExtensions,
            'unwantedRecommendations': ignoredRecommendations,
        }, null, '\t')));
        const myWorkspace = (0, testWorkspace_js_1.testWorkspace)(folderDir);
        instantiationService.stub(files_js_1.IFileService, fileService);
        workspaceService = new workbenchTestServices_js_2.TestContextService(myWorkspace);
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, workspaceService);
        instantiationService.stub(workspaceExtensionsConfig_js_1.IWorkspaceExtensionsConfigService, disposableStore.add(instantiationService.createInstance(workspaceExtensionsConfig_js_1.WorkspaceExtensionsConfigService)));
        instantiationService.stub(extensionRecommendations_js_1.IExtensionIgnoredRecommendationsService, disposableStore.add(instantiationService.createInstance(extensionIgnoredRecommendationsService_js_1.ExtensionIgnoredRecommendationsService)));
        instantiationService.stub(extensionRecommendations_js_2.IExtensionRecommendationNotificationService, disposableStore.add(instantiationService.createInstance(extensionRecommendationNotificationService_js_1.ExtensionRecommendationNotificationService)));
    }
    function testNoPromptForValidRecommendations(recommendations) {
        return setUpFolderWorkspace('myFolder', recommendations).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            return testObject.activationPromise.then(() => {
                assert_1.default.strictEqual(Object.keys(testObject.getAllRecommendationsWithReason()).length, recommendations.length);
                assert_1.default.ok(!prompted);
            });
        });
    }
    function testNoPromptOrRecommendationsForValidRecommendations(recommendations) {
        return setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            assert_1.default.ok(!prompted);
            return testObject.getWorkspaceRecommendations().then(() => {
                assert_1.default.strictEqual(Object.keys(testObject.getAllRecommendationsWithReason()).length, 0);
                assert_1.default.ok(!prompted);
            });
        });
    }
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations when galleryService is absent', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const galleryQuerySpy = sinon.spy();
        instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, { query: galleryQuerySpy, isEnabled: () => false });
        return testNoPromptOrRecommendationsForValidRecommendations(mockTestData.validRecommendedExtensions)
            .then(() => assert_1.default.ok(galleryQuerySpy.notCalled));
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations during extension development', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        instantiationService.stub(environment_js_1.IEnvironmentService, { extensionDevelopmentLocationURI: [uri_js_1.URI.file('/folder/file')], isExtensionDevelopment: true });
        return testNoPromptOrRecommendationsForValidRecommendations(mockTestData.validRecommendedExtensions);
    }));
    test('ExtensionRecommendationsService: No workspace recommendations or prompts when extensions.json has empty array', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        return testNoPromptForValidRecommendations([]);
    }));
    test('ExtensionRecommendationsService: Prompt for valid workspace recommendations', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        await setUpFolderWorkspace('myFolder', mockTestData.recommendedExtensions);
        testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
        await event_js_1.Event.toPromise(promptedEmitter.event);
        const recommendations = Object.keys(testObject.getAllRecommendationsWithReason());
        const expected = [...mockTestData.validRecommendedExtensions, 'unknown.extension'];
        assert_1.default.strictEqual(recommendations.length, expected.length);
        expected.forEach(x => {
            assert_1.default.strictEqual(recommendations.indexOf(x.toLowerCase()) > -1, true);
        });
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations if they are already installed', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', mockExtensionLocal);
        return testNoPromptForValidRecommendations(mockTestData.validRecommendedExtensions);
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations with casing mismatch if they are already installed', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        instantiationService.stubPromise(extensionManagement_js_1.IExtensionManagementService, 'getInstalled', mockExtensionLocal);
        return testNoPromptForValidRecommendations(mockTestData.validRecommendedExtensions.map(x => x.toUpperCase()));
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations if ignoreRecommendations is set', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        testConfigurationService.setUserConfiguration(extensions_js_1.ConfigurationKey, { ignoreRecommendations: true });
        return testNoPromptForValidRecommendations(mockTestData.validRecommendedExtensions);
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations if showRecommendationsOnlyOnDemand is set', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        testConfigurationService.setUserConfiguration(extensions_js_1.ConfigurationKey, { showRecommendationsOnlyOnDemand: true });
        return setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            return testObject.activationPromise.then(() => {
                assert_1.default.ok(!prompted);
            });
        });
    }));
    test('ExtensionRecommendationsService: No Prompt for valid workspace recommendations if ignoreRecommendations is set for current workspace', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        return testNoPromptForValidRecommendations(mockTestData.validRecommendedExtensions);
    }));
    test('ExtensionRecommendationsService: No Recommendations of globally ignored recommendations', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/recommendations', '["ms-dotnettools.csharp", "ms-python.python", "ms-vscode.vscode-typescript-tslint-plugin"]', storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/ignored_recommendations', '["ms-dotnettools.csharp", "mockpublisher2.mockextension2"]', storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        return setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            return testObject.activationPromise.then(() => {
                const recommendations = testObject.getAllRecommendationsWithReason();
                assert_1.default.ok(!recommendations['ms-dotnettools.csharp']); // stored recommendation that has been globally ignored
                assert_1.default.ok(recommendations['ms-python.python']); // stored recommendation
                assert_1.default.ok(recommendations['mockpublisher1.mockextension1']); // workspace recommendation
                assert_1.default.ok(!recommendations['mockpublisher2.mockextension2']); // workspace recommendation that has been globally ignored
            });
        });
    }));
    test('ExtensionRecommendationsService: No Recommendations of workspace ignored recommendations', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const ignoredRecommendations = ['ms-dotnettools.csharp', 'mockpublisher2.mockextension2']; // ignore a stored recommendation and a workspace recommendation.
        const storedRecommendations = '["ms-dotnettools.csharp", "ms-python.python"]';
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/recommendations', storedRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        return setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions, ignoredRecommendations).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            return testObject.activationPromise.then(() => {
                const recommendations = testObject.getAllRecommendationsWithReason();
                assert_1.default.ok(!recommendations['ms-dotnettools.csharp']); // stored recommendation that has been workspace ignored
                assert_1.default.ok(recommendations['ms-python.python']); // stored recommendation
                assert_1.default.ok(recommendations['mockpublisher1.mockextension1']); // workspace recommendation
                assert_1.default.ok(!recommendations['mockpublisher2.mockextension2']); // workspace recommendation that has been workspace ignored
            });
        });
    }));
    test('ExtensionRecommendationsService: Able to retrieve collection of all ignored recommendations', async () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const storageService = instantiationService.get(storage_js_1.IStorageService);
        const workspaceIgnoredRecommendations = ['ms-dotnettools.csharp']; // ignore a stored recommendation and a workspace recommendation.
        const storedRecommendations = '["ms-dotnettools.csharp", "ms-python.python"]';
        const globallyIgnoredRecommendations = '["mockpublisher2.mockextension2"]'; // ignore a workspace recommendation.
        storageService.store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        storageService.store('extensionsAssistant/recommendations', storedRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        storageService.store('extensionsAssistant/ignored_recommendations', globallyIgnoredRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        await setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions, workspaceIgnoredRecommendations);
        testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
        await testObject.activationPromise;
        const recommendations = testObject.getAllRecommendationsWithReason();
        assert_1.default.deepStrictEqual(Object.keys(recommendations), ['ms-python.python', 'mockpublisher1.mockextension1']);
    }));
    test('ExtensionRecommendationsService: Able to dynamically ignore/unignore global recommendations', async () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const storageService = instantiationService.get(storage_js_1.IStorageService);
        const storedRecommendations = '["ms-dotnettools.csharp", "ms-python.python"]';
        const globallyIgnoredRecommendations = '["mockpublisher2.mockextension2"]'; // ignore a workspace recommendation.
        storageService.store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        storageService.store('extensionsAssistant/recommendations', storedRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        storageService.store('extensionsAssistant/ignored_recommendations', globallyIgnoredRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        await setUpFolderWorkspace('myFolder', mockTestData.validRecommendedExtensions);
        const extensionIgnoredRecommendationsService = instantiationService.get(extensionRecommendations_js_1.IExtensionIgnoredRecommendationsService);
        testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
        await testObject.activationPromise;
        let recommendations = testObject.getAllRecommendationsWithReason();
        assert_1.default.ok(recommendations['ms-python.python']);
        assert_1.default.ok(recommendations['mockpublisher1.mockextension1']);
        assert_1.default.ok(!recommendations['mockpublisher2.mockextension2']);
        extensionIgnoredRecommendationsService.toggleGlobalIgnoredRecommendation('mockpublisher1.mockextension1', true);
        recommendations = testObject.getAllRecommendationsWithReason();
        assert_1.default.ok(recommendations['ms-python.python']);
        assert_1.default.ok(!recommendations['mockpublisher1.mockextension1']);
        assert_1.default.ok(!recommendations['mockpublisher2.mockextension2']);
        extensionIgnoredRecommendationsService.toggleGlobalIgnoredRecommendation('mockpublisher1.mockextension1', false);
        recommendations = testObject.getAllRecommendationsWithReason();
        assert_1.default.ok(recommendations['ms-python.python']);
        assert_1.default.ok(recommendations['mockpublisher1.mockextension1']);
        assert_1.default.ok(!recommendations['mockpublisher2.mockextension2']);
    }));
    test('test global extensions are modified and recommendation change event is fired when an extension is ignored', async () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const storageService = instantiationService.get(storage_js_1.IStorageService);
        const changeHandlerTarget = sinon.spy();
        const ignoredExtensionId = 'Some.Extension';
        storageService.store('extensionsAssistant/workspaceRecommendationsIgnore', true, storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        storageService.store('extensionsAssistant/ignored_recommendations', '["ms-vscode.vscode"]', storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        await setUpFolderWorkspace('myFolder', []);
        testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
        const extensionIgnoredRecommendationsService = instantiationService.get(extensionRecommendations_js_1.IExtensionIgnoredRecommendationsService);
        disposableStore.add(extensionIgnoredRecommendationsService.onDidChangeGlobalIgnoredRecommendation(changeHandlerTarget));
        extensionIgnoredRecommendationsService.toggleGlobalIgnoredRecommendation(ignoredExtensionId, true);
        await testObject.activationPromise;
        assert_1.default.ok(changeHandlerTarget.calledOnce);
        assert_1.default.ok(changeHandlerTarget.getCall(0).calledWithMatch({ extensionId: ignoredExtensionId.toLowerCase(), isRecommended: false }));
    }));
    test('ExtensionRecommendationsService: Get file based recommendations from storage (old format)', () => (0, timeTravelScheduler_js_1.runWithFakedTimers)({ useFakeTimers: true }, async () => {
        const storedRecommendations = '["ms-dotnettools.csharp", "ms-python.python", "ms-vscode.vscode-typescript-tslint-plugin"]';
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/recommendations', storedRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        return setUpFolderWorkspace('myFolder', []).then(() => {
            testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
            return testObject.activationPromise.then(() => {
                const recommendations = testObject.getFileBasedRecommendations();
                assert_1.default.strictEqual(recommendations.length, 2);
                assert_1.default.ok(recommendations.some(extensionId => extensionId === 'ms-dotnettools.csharp')); // stored recommendation that exists in product.extensionTips
                assert_1.default.ok(recommendations.some(extensionId => extensionId === 'ms-python.python')); // stored recommendation that exists in product.extensionImportantTips
                assert_1.default.ok(recommendations.every(extensionId => extensionId !== 'ms-vscode.vscode-typescript-tslint-plugin')); // stored recommendation that is no longer in neither product.extensionTips nor product.extensionImportantTips
            });
        });
    }));
    test('ExtensionRecommendationsService: Get file based recommendations from storage (new format)', async () => {
        const milliSecondsInADay = 1000 * 60 * 60 * 24;
        const now = Date.now();
        const tenDaysOld = 10 * milliSecondsInADay;
        const storedRecommendations = `{"ms-dotnettools.csharp": ${now}, "ms-python.python": ${now}, "ms-vscode.vscode-typescript-tslint-plugin": ${now}, "lukehoban.Go": ${tenDaysOld}}`;
        instantiationService.get(storage_js_1.IStorageService).store('extensionsAssistant/recommendations', storedRecommendations, storage_js_1.StorageScope.PROFILE, storage_js_1.StorageTarget.MACHINE);
        await setUpFolderWorkspace('myFolder', []);
        testObject = disposableStore.add(instantiationService.createInstance(extensionRecommendationsService_js_1.ExtensionRecommendationsService));
        await testObject.activationPromise;
        const recommendations = testObject.getFileBasedRecommendations();
        assert_1.default.strictEqual(recommendations.length, 2);
        assert_1.default.ok(recommendations.some(extensionId => extensionId === 'ms-dotnettools.csharp')); // stored recommendation that exists in product.extensionTips
        assert_1.default.ok(recommendations.some(extensionId => extensionId === 'ms-python.python')); // stored recommendation that exists in product.extensionImportantTips
        assert_1.default.ok(recommendations.every(extensionId => extensionId !== 'ms-vscode.vscode-typescript-tslint-plugin')); // stored recommendation that is no longer in neither product.extensionTips nor product.extensionImportantTips
        assert_1.default.ok(recommendations.every(extensionId => extensionId !== 'lukehoban.Go')); //stored recommendation that is older than a week
    });
});
