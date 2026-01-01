"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DesktopMain = void 0;
exports.main = main;
const nls_js_1 = require("../../nls.js");
const product_js_1 = __importDefault(require("../../platform/product/common/product.js"));
const workbench_js_1 = require("../browser/workbench.js");
const window_js_1 = require("./window.js");
const browser_js_1 = require("../../base/browser/browser.js");
const dom_js_1 = require("../../base/browser/dom.js");
const errors_js_1 = require("../../base/common/errors.js");
const uri_js_1 = require("../../base/common/uri.js");
const configurationService_js_1 = require("../services/configuration/browser/configurationService.js");
const environmentService_js_1 = require("../services/environment/electron-browser/environmentService.js");
const serviceCollection_js_1 = require("../../platform/instantiation/common/serviceCollection.js");
const log_js_1 = require("../../platform/log/common/log.js");
const storageService_js_1 = require("../services/storage/electron-browser/storageService.js");
const workspace_js_1 = require("../../platform/workspace/common/workspace.js");
const configuration_js_1 = require("../services/configuration/common/configuration.js");
const storage_js_1 = require("../../platform/storage/common/storage.js");
const lifecycle_js_1 = require("../../base/common/lifecycle.js");
const services_js_1 = require("../../platform/ipc/electron-browser/services.js");
const mainProcessService_js_1 = require("../../platform/ipc/common/mainProcessService.js");
const sharedProcessService_js_1 = require("../services/sharedProcess/electron-browser/sharedProcessService.js");
const remoteAuthorityResolverService_js_1 = require("../../platform/remote/electron-browser/remoteAuthorityResolverService.js");
const remoteAuthorityResolver_js_1 = require("../../platform/remote/common/remoteAuthorityResolver.js");
const remoteAgentService_js_1 = require("../services/remote/electron-browser/remoteAgentService.js");
const remoteAgentService_js_2 = require("../services/remote/common/remoteAgentService.js");
const fileService_js_1 = require("../../platform/files/common/fileService.js");
const files_js_1 = require("../../platform/files/common/files.js");
const remoteFileSystemProviderClient_js_1 = require("../services/remote/common/remoteFileSystemProviderClient.js");
const configurationCache_js_1 = require("../services/configuration/common/configurationCache.js");
const sign_js_1 = require("../../platform/sign/common/sign.js");
const productService_js_1 = require("../../platform/product/common/productService.js");
const uriIdentity_js_1 = require("../../platform/uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../platform/uriIdentity/common/uriIdentityService.js");
const nativeKeyboardLayoutService_js_1 = require("../services/keybinding/electron-browser/nativeKeyboardLayoutService.js");
const mainProcessService_js_2 = require("../../platform/ipc/electron-browser/mainProcessService.js");
const logIpc_js_1 = require("../../platform/log/common/logIpc.js");
const ipc_js_1 = require("../../base/parts/ipc/common/ipc.js");
const logService_js_1 = require("../services/log/electron-browser/logService.js");
const workspaceTrust_js_1 = require("../services/workspaces/common/workspaceTrust.js");
const workspaceTrust_js_2 = require("../../platform/workspace/common/workspaceTrust.js");
const objects_js_1 = require("../../base/common/objects.js");
const utilityProcessWorkerWorkbenchService_js_1 = require("../services/utilityProcess/electron-browser/utilityProcessWorkerWorkbenchService.js");
const platform_js_1 = require("../../base/common/platform.js");
const network_js_1 = require("../../base/common/network.js");
const diskFileSystemProvider_js_1 = require("../services/files/electron-browser/diskFileSystemProvider.js");
const fileUserDataProvider_js_1 = require("../../platform/userData/common/fileUserDataProvider.js");
const userDataProfile_js_1 = require("../../platform/userDataProfile/common/userDataProfile.js");
const userDataProfileIpc_js_1 = require("../../platform/userDataProfile/common/userDataProfileIpc.js");
const policyIpc_js_1 = require("../../platform/policy/common/policyIpc.js");
const policy_js_1 = require("../../platform/policy/common/policy.js");
const userDataProfileService_js_1 = require("../services/userDataProfile/common/userDataProfileService.js");
const userDataProfile_js_2 = require("../services/userDataProfile/common/userDataProfile.js");
const browserSocketFactory_js_1 = require("../../platform/remote/browser/browserSocketFactory.js");
const remoteSocketFactoryService_js_1 = require("../../platform/remote/common/remoteSocketFactoryService.js");
const electronRemoteResourceLoader_js_1 = require("../../platform/remote/electron-browser/electronRemoteResourceLoader.js");
const window_js_2 = require("../../platform/window/electron-browser/window.js");
const window_js_3 = require("../../base/browser/window.js");
const defaultAccount_js_1 = require("../../platform/defaultAccount/common/defaultAccount.js");
const defaultAccount_js_2 = require("../services/accounts/common/defaultAccount.js");
const accountPolicyService_js_1 = require("../services/policies/common/accountPolicyService.js");
const multiplexPolicyService_js_1 = require("../services/policies/common/multiplexPolicyService.js");
class DesktopMain extends lifecycle_js_1.Disposable {
    constructor(configuration) {
        super();
        this.configuration = configuration;
        this.init();
    }
    init() {
        // Massage configuration file URIs
        this.reviveUris();
        // Apply fullscreen early if configured
        (0, browser_js_1.setFullscreen)(!!this.configuration.fullscreen, window_js_3.mainWindow);
    }
    reviveUris() {
        // Workspace
        const workspace = (0, workspace_js_1.reviveIdentifier)(this.configuration.workspace);
        if ((0, workspace_js_1.isWorkspaceIdentifier)(workspace) || (0, workspace_js_1.isSingleFolderWorkspaceIdentifier)(workspace)) {
            this.configuration.workspace = workspace;
        }
        // Files
        const filesToWait = this.configuration.filesToWait;
        const filesToWaitPaths = filesToWait?.paths;
        for (const paths of [filesToWaitPaths, this.configuration.filesToOpenOrCreate, this.configuration.filesToDiff, this.configuration.filesToMerge]) {
            if (Array.isArray(paths)) {
                for (const path of paths) {
                    if (path.fileUri) {
                        path.fileUri = uri_js_1.URI.revive(path.fileUri);
                    }
                }
            }
        }
        if (filesToWait) {
            filesToWait.waitMarkerFileUri = uri_js_1.URI.revive(filesToWait.waitMarkerFileUri);
        }
    }
    async open() {
        // Init services and wait for DOM to be ready in parallel
        const [services] = await Promise.all([this.initServices(), (0, dom_js_1.domContentLoaded)(window_js_3.mainWindow)]);
        // Apply zoom level early once we have a configuration service
        // and before the workbench is created to prevent flickering.
        // We also need to respect that zoom level can be configured per
        // workspace, so we need the resolved configuration service.
        // Finally, it is possible for the window to have a custom
        // zoom level that is not derived from settings.
        // (fixes https://github.com/microsoft/vscode/issues/187982)
        this.applyWindowZoomLevel(services.configurationService);
        // Create Workbench
        const workbench = new workbench_js_1.Workbench(window_js_3.mainWindow.document.body, {
            extraClasses: this.getExtraClasses(),
            resetLayout: this.configuration['disable-layout-restore'] === true
        }, services.serviceCollection, services.logService);
        // Listeners
        this.registerListeners(workbench, services.storageService);
        // Startup
        const instantiationService = workbench.startup();
        // Window
        this._register(instantiationService.createInstance(window_js_1.NativeWindow));
    }
    applyWindowZoomLevel(configurationService) {
        let zoomLevel = undefined;
        if (this.configuration.isCustomZoomLevel && typeof this.configuration.zoomLevel === 'number') {
            zoomLevel = this.configuration.zoomLevel;
        }
        else {
            const windowConfig = configurationService.getValue();
            zoomLevel = typeof windowConfig.window?.zoomLevel === 'number' ? windowConfig.window.zoomLevel : 0;
        }
        (0, window_js_2.applyZoom)(zoomLevel, window_js_3.mainWindow);
    }
    getExtraClasses() {
        if (platform_js_1.isMacintosh && (0, platform_js_1.isTahoeOrNewer)(this.configuration.os.release)) {
            return ['macos-tahoe'];
        }
        return [];
    }
    registerListeners(workbench, storageService) {
        // Workbench Lifecycle
        this._register(workbench.onWillShutdown(event => event.join(storageService.close(), { id: 'join.closeStorage', label: (0, nls_js_1.localize)('join.closeStorage', "Saving UI state") })));
        this._register(workbench.onDidShutdown(() => this.dispose()));
    }
    async initServices() {
        const serviceCollection = new serviceCollection_js_1.ServiceCollection();
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        //
        // NOTE: Please do NOT register services here. Use `registerSingleton()`
        //       from `workbench.common.main.ts` if the service is shared between
        //       desktop and web or `workbench.desktop.main.ts` if the service
        //       is desktop only.
        //
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // Main Process
        const mainProcessService = this._register(new mainProcessService_js_2.ElectronIPCMainProcessService(this.configuration.windowId));
        serviceCollection.set(mainProcessService_js_1.IMainProcessService, mainProcessService);
        // Product
        const productService = { _serviceBrand: undefined, ...product_js_1.default };
        serviceCollection.set(productService_js_1.IProductService, productService);
        // Environment
        const environmentService = new environmentService_js_1.NativeWorkbenchEnvironmentService(this.configuration, productService);
        serviceCollection.set(environmentService_js_1.INativeWorkbenchEnvironmentService, environmentService);
        // Logger
        const loggers = this.configuration.loggers.map(loggerResource => ({ ...loggerResource, resource: uri_js_1.URI.revive(loggerResource.resource) }));
        const loggerService = new logIpc_js_1.LoggerChannelClient(this.configuration.windowId, this.configuration.logLevel, environmentService.windowLogsPath, loggers, mainProcessService.getChannel('logger'));
        serviceCollection.set(log_js_1.ILoggerService, loggerService);
        // Log
        const logService = this._register(new logService_js_1.NativeLogService(loggerService, environmentService));
        serviceCollection.set(log_js_1.ILogService, logService);
        if (platform_js_1.isCI) {
            logService.info('workbench#open()'); // marking workbench open helps to diagnose flaky integration/smoke tests
        }
        if (logService.getLevel() === log_js_1.LogLevel.Trace) {
            logService.trace('workbench#open(): with configuration', (0, objects_js_1.safeStringify)({ ...this.configuration, nls: undefined /* exclude large property */ }));
        }
        // Default Account
        const defaultAccountService = this._register(new defaultAccount_js_2.DefaultAccountService());
        serviceCollection.set(defaultAccount_js_1.IDefaultAccountService, defaultAccountService);
        // Policies
        let policyService;
        const accountPolicy = new accountPolicyService_js_1.AccountPolicyService(logService, defaultAccountService);
        if (this.configuration.policiesData) {
            const policyChannel = new policyIpc_js_1.PolicyChannelClient(this.configuration.policiesData, mainProcessService.getChannel('policy'));
            policyService = new multiplexPolicyService_js_1.MultiplexPolicyService([policyChannel, accountPolicy], logService);
        }
        else {
            policyService = accountPolicy;
        }
        serviceCollection.set(policy_js_1.IPolicyService, policyService);
        // Shared Process
        const sharedProcessService = new sharedProcessService_js_1.SharedProcessService(this.configuration.windowId, logService);
        serviceCollection.set(services_js_1.ISharedProcessService, sharedProcessService);
        // Utility Process Worker
        const utilityProcessWorkerWorkbenchService = new utilityProcessWorkerWorkbenchService_js_1.UtilityProcessWorkerWorkbenchService(this.configuration.windowId, logService, mainProcessService);
        serviceCollection.set(utilityProcessWorkerWorkbenchService_js_1.IUtilityProcessWorkerWorkbenchService, utilityProcessWorkerWorkbenchService);
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        //
        // NOTE: Please do NOT register services here. Use `registerSingleton()`
        //       from `workbench.common.main.ts` if the service is shared between
        //       desktop and web or `workbench.desktop.main.ts` if the service
        //       is desktop only.
        //
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // Sign
        const signService = ipc_js_1.ProxyChannel.toService(mainProcessService.getChannel('sign'));
        serviceCollection.set(sign_js_1.ISignService, signService);
        // Files
        const fileService = this._register(new fileService_js_1.FileService(logService));
        serviceCollection.set(files_js_1.IFileService, fileService);
        // Remote
        const remoteAuthorityResolverService = new remoteAuthorityResolverService_js_1.RemoteAuthorityResolverService(productService, new electronRemoteResourceLoader_js_1.ElectronRemoteResourceLoader(environmentService.window.id, mainProcessService, fileService));
        serviceCollection.set(remoteAuthorityResolver_js_1.IRemoteAuthorityResolverService, remoteAuthorityResolverService);
        // Local Files
        const diskFileSystemProvider = this._register(new diskFileSystemProvider_js_1.DiskFileSystemProvider(mainProcessService, utilityProcessWorkerWorkbenchService, logService, loggerService));
        fileService.registerProvider(network_js_1.Schemas.file, diskFileSystemProvider);
        // URI Identity
        const uriIdentityService = new uriIdentityService_js_1.UriIdentityService(fileService);
        serviceCollection.set(uriIdentity_js_1.IUriIdentityService, uriIdentityService);
        // User Data Profiles
        const userDataProfilesService = new userDataProfileIpc_js_1.UserDataProfilesService(this.configuration.profiles.all, uri_js_1.URI.revive(this.configuration.profiles.home).with({ scheme: environmentService.userRoamingDataHome.scheme }), mainProcessService.getChannel('userDataProfiles'));
        serviceCollection.set(userDataProfile_js_1.IUserDataProfilesService, userDataProfilesService);
        const userDataProfileService = new userDataProfileService_js_1.UserDataProfileService((0, userDataProfile_js_1.reviveProfile)(this.configuration.profiles.profile, userDataProfilesService.profilesHome.scheme));
        serviceCollection.set(userDataProfile_js_2.IUserDataProfileService, userDataProfileService);
        // Use FileUserDataProvider for user data to
        // enable atomic read / write operations.
        fileService.registerProvider(network_js_1.Schemas.vscodeUserData, this._register(new fileUserDataProvider_js_1.FileUserDataProvider(network_js_1.Schemas.file, diskFileSystemProvider, network_js_1.Schemas.vscodeUserData, userDataProfilesService, uriIdentityService, logService)));
        // Remote Agent
        const remoteSocketFactoryService = new remoteSocketFactoryService_js_1.RemoteSocketFactoryService();
        remoteSocketFactoryService.register(remoteAuthorityResolver_js_1.RemoteConnectionType.WebSocket, new browserSocketFactory_js_1.BrowserSocketFactory(null));
        serviceCollection.set(remoteSocketFactoryService_js_1.IRemoteSocketFactoryService, remoteSocketFactoryService);
        const remoteAgentService = this._register(new remoteAgentService_js_1.RemoteAgentService(remoteSocketFactoryService, userDataProfileService, environmentService, productService, remoteAuthorityResolverService, signService, logService));
        serviceCollection.set(remoteAgentService_js_2.IRemoteAgentService, remoteAgentService);
        // Remote Files
        this._register(remoteFileSystemProviderClient_js_1.RemoteFileSystemProviderClient.register(remoteAgentService, fileService, logService));
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        //
        // NOTE: Please do NOT register services here. Use `registerSingleton()`
        //       from `workbench.common.main.ts` if the service is shared between
        //       desktop and web or `workbench.desktop.main.ts` if the service
        //       is desktop only.
        //
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        // Create services that require resolving in parallel
        const workspace = this.resolveWorkspaceIdentifier(environmentService);
        const [configurationService, storageService] = await Promise.all([
            this.createWorkspaceService(workspace, environmentService, userDataProfileService, userDataProfilesService, fileService, remoteAgentService, uriIdentityService, logService, policyService).then(service => {
                // Workspace
                serviceCollection.set(workspace_js_1.IWorkspaceContextService, service);
                // Configuration
                serviceCollection.set(configuration_js_1.IWorkbenchConfigurationService, service);
                return service;
            }),
            this.createStorageService(workspace, environmentService, userDataProfileService, userDataProfilesService, mainProcessService).then(service => {
                // Storage
                serviceCollection.set(storage_js_1.IStorageService, service);
                return service;
            }),
            this.createKeyboardLayoutService(mainProcessService).then(service => {
                // KeyboardLayout
                serviceCollection.set(nativeKeyboardLayoutService_js_1.INativeKeyboardLayoutService, service);
                return service;
            })
        ]);
        // Workspace Trust Service
        const workspaceTrustEnablementService = new workspaceTrust_js_1.WorkspaceTrustEnablementService(configurationService, environmentService);
        serviceCollection.set(workspaceTrust_js_2.IWorkspaceTrustEnablementService, workspaceTrustEnablementService);
        const workspaceTrustManagementService = new workspaceTrust_js_1.WorkspaceTrustManagementService(configurationService, remoteAuthorityResolverService, storageService, uriIdentityService, environmentService, configurationService, workspaceTrustEnablementService, fileService);
        serviceCollection.set(workspaceTrust_js_2.IWorkspaceTrustManagementService, workspaceTrustManagementService);
        // Update workspace trust so that configuration is updated accordingly
        configurationService.updateWorkspaceTrust(workspaceTrustManagementService.isWorkspaceTrusted());
        this._register(workspaceTrustManagementService.onDidChangeTrust(() => configurationService.updateWorkspaceTrust(workspaceTrustManagementService.isWorkspaceTrusted())));
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        //
        // NOTE: Please do NOT register services here. Use `registerSingleton()`
        //       from `workbench.common.main.ts` if the service is shared between
        //       desktop and web or `workbench.desktop.main.ts` if the service
        //       is desktop only.
        //
        // !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
        return { serviceCollection, logService, storageService, configurationService };
    }
    resolveWorkspaceIdentifier(environmentService) {
        // Return early for when a folder or multi-root is opened
        if (this.configuration.workspace) {
            return this.configuration.workspace;
        }
        // Otherwise, workspace is empty, so we derive an identifier
        return (0, workspace_js_1.toWorkspaceIdentifier)(this.configuration.backupPath, environmentService.isExtensionDevelopment);
    }
    async createWorkspaceService(workspace, environmentService, userDataProfileService, userDataProfilesService, fileService, remoteAgentService, uriIdentityService, logService, policyService) {
        const configurationCache = new configurationCache_js_1.ConfigurationCache([network_js_1.Schemas.file, network_js_1.Schemas.vscodeUserData] /* Cache all non native resources */, environmentService, fileService);
        const workspaceService = new configurationService_js_1.WorkspaceService({ remoteAuthority: environmentService.remoteAuthority, configurationCache }, environmentService, userDataProfileService, userDataProfilesService, fileService, remoteAgentService, uriIdentityService, logService, policyService);
        try {
            await workspaceService.initialize(workspace);
            return workspaceService;
        }
        catch (error) {
            (0, errors_js_1.onUnexpectedError)(error);
            return workspaceService;
        }
    }
    async createStorageService(workspace, environmentService, userDataProfileService, userDataProfilesService, mainProcessService) {
        const storageService = new storageService_js_1.NativeWorkbenchStorageService(workspace, userDataProfileService, userDataProfilesService, mainProcessService, environmentService);
        try {
            await storageService.initialize();
            return storageService;
        }
        catch (error) {
            (0, errors_js_1.onUnexpectedError)(error);
            return storageService;
        }
    }
    async createKeyboardLayoutService(mainProcessService) {
        const keyboardLayoutService = new nativeKeyboardLayoutService_js_1.NativeKeyboardLayoutService(mainProcessService);
        try {
            await keyboardLayoutService.initialize();
            return keyboardLayoutService;
        }
        catch (error) {
            (0, errors_js_1.onUnexpectedError)(error);
            return keyboardLayoutService;
        }
    }
}
exports.DesktopMain = DesktopMain;
function main(configuration) {
    const workbench = new DesktopMain(configuration);
    return workbench.open();
}
