"use strict";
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
exports.TestExtensionEnablementService = void 0;
exports.anExtensionManagementServerService = anExtensionManagementServerService;
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const sinon = __importStar(require("sinon"));
const extensionManagement_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagement.js");
const extensionManagement_js_2 = require("../../common/extensionManagement.js");
const extensionEnablementService_js_1 = require("../../browser/extensionEnablementService.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const event_js_1 = require("../../../../../base/common/event.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const environmentService_js_1 = require("../../../environment/common/environmentService.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const extensions_js_1 = require("../../../../../platform/extensions/common/extensions.js");
const types_js_1 = require("../../../../../base/common/types.js");
const extensionManagementUtil_js_1 = require("../../../../../platform/extensionManagement/common/extensionManagementUtil.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const network_js_1 = require("../../../../../base/common/network.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const extensionEnablementService_js_2 = require("../../../../../platform/extensionManagement/common/extensionEnablementService.js");
const userDataSyncAccount_js_1 = require("../../../../../platform/userDataSync/common/userDataSyncAccount.js");
const userDataSync_js_1 = require("../../../../../platform/userDataSync/common/userDataSync.js");
const lifecycle_js_1 = require("../../../lifecycle/common/lifecycle.js");
const notification_js_1 = require("../../../../../platform/notification/common/notification.js");
const testNotificationService_js_1 = require("../../../../../platform/notification/test/common/testNotificationService.js");
const host_js_1 = require("../../../host/browser/host.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const workspaceTrust_js_1 = require("../../../../../platform/workspace/common/workspaceTrust.js");
const extensionManifestPropertiesService_js_1 = require("../../../extensions/common/extensionManifestPropertiesService.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const testWorkspace_js_1 = require("../../../../../platform/workspace/test/common/testWorkspace.js");
const extensionManagementService_js_1 = require("../../common/extensionManagementService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const lifecycle_js_2 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const fileService_js_1 = require("../../../../../platform/files/common/fileService.js");
const productService_js_1 = require("../../../../../platform/product/common/productService.js");
const allowedExtensionsService_js_1 = require("../../../../../platform/extensionManagement/common/allowedExtensionsService.js");
function createStorageService(instantiationService, disposableStore) {
    let service = instantiationService.get(storage_js_1.IStorageService);
    if (!service) {
        let workspaceContextService = instantiationService.get(workspace_js_1.IWorkspaceContextService);
        if (!workspaceContextService) {
            workspaceContextService = instantiationService.stub(workspace_js_1.IWorkspaceContextService, {
                getWorkbenchState: () => workspace_js_1.WorkbenchState.FOLDER,
                getWorkspace: () => testWorkspace_js_1.TestWorkspace
            });
        }
        service = instantiationService.stub(storage_js_1.IStorageService, disposableStore.add(new storage_js_1.InMemoryStorageService()));
    }
    return service;
}
class TestExtensionEnablementService extends extensionEnablementService_js_1.ExtensionEnablementService {
    constructor(instantiationService) {
        const disposables = new lifecycle_js_2.DisposableStore();
        const storageService = createStorageService(instantiationService, disposables);
        const extensionManagementServerService = instantiationService.get(extensionManagement_js_2.IExtensionManagementServerService) ||
            instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService({
                id: 'local',
                label: 'local',
                extensionManagementService: {
                    onInstallExtension: disposables.add(new event_js_1.Emitter()).event,
                    onDidInstallExtensions: disposables.add(new event_js_1.Emitter()).event,
                    onUninstallExtension: disposables.add(new event_js_1.Emitter()).event,
                    onDidUninstallExtension: disposables.add(new event_js_1.Emitter()).event,
                    onDidChangeProfile: disposables.add(new event_js_1.Emitter()).event,
                    onDidUpdateExtensionMetadata: disposables.add(new event_js_1.Emitter()).event,
                    onProfileAwareDidInstallExtensions: event_js_1.Event.None,
                },
            }, null, null));
        const extensionManagementService = disposables.add(instantiationService.createInstance(extensionManagementService_js_1.ExtensionManagementService));
        const workbenchExtensionManagementService = instantiationService.get(extensionManagement_js_2.IWorkbenchExtensionManagementService) || instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionManagementService, extensionManagementService);
        const workspaceTrustManagementService = instantiationService.get(workspaceTrust_js_1.IWorkspaceTrustManagementService) || instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, disposables.add(new workbenchTestServices_js_2.TestWorkspaceTrustManagementService()));
        super(storageService, disposables.add(new extensionEnablementService_js_2.GlobalExtensionEnablementService(storageService, extensionManagementService)), instantiationService.get(workspace_js_1.IWorkspaceContextService) || new workbenchTestServices_js_2.TestContextService(), instantiationService.get(environmentService_js_1.IWorkbenchEnvironmentService) || instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, {}), workbenchExtensionManagementService, instantiationService.get(configuration_js_1.IConfigurationService), extensionManagementServerService, instantiationService.get(userDataSync_js_1.IUserDataSyncEnablementService) || instantiationService.stub(userDataSync_js_1.IUserDataSyncEnablementService, { isEnabled() { return false; } }), instantiationService.get(userDataSyncAccount_js_1.IUserDataSyncAccountService) || instantiationService.stub(userDataSyncAccount_js_1.IUserDataSyncAccountService, userDataSyncAccount_js_1.UserDataSyncAccountService), instantiationService.get(lifecycle_js_1.ILifecycleService) || instantiationService.stub(lifecycle_js_1.ILifecycleService, disposables.add(new workbenchTestServices_js_1.TestLifecycleService())), instantiationService.get(notification_js_1.INotificationService) || instantiationService.stub(notification_js_1.INotificationService, new testNotificationService_js_1.TestNotificationService()), instantiationService.get(host_js_1.IHostService), new class extends (0, mock_js_1.mock)() {
            isDisabledByBisect() { return false; }
        }, instantiationService.stub(extensionManagement_js_1.IAllowedExtensionsService, disposables.add(new allowedExtensionsService_js_1.AllowedExtensionsService(instantiationService.get(productService_js_1.IProductService), instantiationService.get(configuration_js_1.IConfigurationService)))), workspaceTrustManagementService, new class extends (0, mock_js_1.mock)() {
            requestWorkspaceTrust(options) { return Promise.resolve(true); }
        }, instantiationService.get(extensionManifestPropertiesService_js_1.IExtensionManifestPropertiesService) || instantiationService.stub(extensionManifestPropertiesService_js_1.IExtensionManifestPropertiesService, disposables.add(new extensionManifestPropertiesService_js_1.ExtensionManifestPropertiesService(workbenchTestServices_js_2.TestProductService, new testConfigurationService_js_1.TestConfigurationService(), new workbenchTestServices_js_2.TestWorkspaceTrustEnablementService(), new log_js_1.NullLogService()))), instantiationService, new log_js_1.NullLogService(), workbenchTestServices_js_1.productService);
        this._register(disposables);
    }
    async waitUntilInitialized() {
        await this.extensionsManager.whenInitialized();
    }
    reset() {
        let extensions = this.globalExtensionEnablementService.getDisabledExtensions();
        for (const e of this._getWorkspaceDisabledExtensions()) {
            if (!extensions.some(r => (0, extensionManagementUtil_js_1.areSameExtensions)(r, e))) {
                extensions.push(e);
            }
        }
        const workspaceEnabledExtensions = this._getWorkspaceEnabledExtensions();
        if (workspaceEnabledExtensions.length) {
            extensions = extensions.filter(r => !workspaceEnabledExtensions.some(e => (0, extensionManagementUtil_js_1.areSameExtensions)(e, r)));
        }
        extensions.forEach(d => this.setEnablement([aLocalExtension(d.id)], extensionManagement_js_2.EnablementState.EnabledGlobally));
    }
}
exports.TestExtensionEnablementService = TestExtensionEnablementService;
suite('ExtensionEnablementService Test', () => {
    const disposableStore = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let testObject;
    const didInstallEvent = new event_js_1.Emitter();
    const didUninstallEvent = new event_js_1.Emitter();
    const didChangeProfileExtensionsEvent = new event_js_1.Emitter();
    const installed = [];
    const malicious = [];
    setup(() => {
        installed.splice(0, installed.length);
        instantiationService = disposableStore.add(new instantiationServiceMock_js_1.TestInstantiationService());
        instantiationService.stub(files_js_1.IFileService, disposableStore.add(new fileService_js_1.FileService(new log_js_1.NullLogService())));
        instantiationService.stub(productService_js_1.IProductService, workbenchTestServices_js_2.TestProductService);
        const testConfigurationService = new testConfigurationService_js_1.TestConfigurationService();
        testConfigurationService.setUserConfiguration(extensionManagement_js_1.AllowedExtensionsConfigKey, { '*': true, 'unallowed': false });
        instantiationService.stub(configuration_js_1.IConfigurationService, testConfigurationService);
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_2.TestContextService());
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService({
            id: 'local',
            label: 'local',
            extensionManagementService: {
                onDidInstallExtensions: didInstallEvent.event,
                onDidUninstallExtension: didUninstallEvent.event,
                onDidChangeProfile: didChangeProfileExtensionsEvent.event,
                onProfileAwareDidInstallExtensions: event_js_1.Event.None,
                getInstalled: () => Promise.resolve(installed),
                async getExtensionsControlManifest() {
                    return {
                        malicious: malicious.map(e => ({ extensionOrPublisher: e })),
                        deprecated: {},
                        search: []
                    };
                }
            },
        }, null, null));
        instantiationService.stub(log_js_1.ILogService, log_js_1.NullLogService);
        instantiationService.stub(extensionManagement_js_2.IWorkbenchExtensionManagementService, disposableStore.add(instantiationService.createInstance(extensionManagementService_js_1.ExtensionManagementService)));
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
    });
    test('test disable an extension globally', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('test disable an extension globally should return truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(value => assert_1.default.ok(value));
    });
    test('test disable an extension globally triggers the change event', async () => {
        const target = sinon.spy();
        disposableStore.add(testObject.onEnablementChanged(target));
        await testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.ok(target.calledOnce);
        assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
    });
    test('test disable an extension globally again should return a falsy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(value => assert_1.default.ok(!value[0]));
    });
    test('test state of globally disabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledGlobally));
    });
    test('test state of globally enabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.EnabledGlobally));
    });
    test('test disable an extension for workspace', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledWorkspace);
    });
    test('test disable an extension for workspace returns a truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(value => assert_1.default.ok(value));
    });
    test('test disable an extension for workspace again should return a falsy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(value => assert_1.default.ok(!value[0]));
    });
    test('test state of workspace disabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledWorkspace));
    });
    test('test state of workspace and globally disabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledWorkspace));
    });
    test('test state of workspace enabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.EnabledWorkspace));
    });
    test('test state of globally disabled and workspace enabled extension', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.EnabledWorkspace));
    });
    test('test state of an extension when disabled for workspace from workspace enabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledWorkspace));
    });
    test('test state of an extension when disabled globally from workspace enabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledGlobally));
    });
    test('test state of an extension when disabled globally from workspace disabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.DisabledGlobally));
    });
    test('test state of an extension when enabled globally from workspace enabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.EnabledGlobally));
    });
    test('test state of an extension when enabled globally from workspace disabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension('pub.a')), extensionManagement_js_2.EnablementState.EnabledGlobally));
    });
    test('test disable an extension for workspace and then globally', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledGlobally);
    });
    test('test disable an extension for workspace and then globally return a truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(value => assert_1.default.ok(value));
    });
    test('test disable an extension for workspace and then globally trigger the change event', () => {
        const target = sinon.spy();
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => disposableStore.add(testObject.onEnablementChanged(target)))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => {
            assert_1.default.ok(target.calledOnce);
            assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
        });
    });
    test('test disable an extension globally and then for workspace', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledWorkspace);
    });
    test('test disable an extension globally and then for workspace return a truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(value => assert_1.default.ok(value));
    });
    test('test disable an extension globally and then for workspace triggers the change event', () => {
        const target = sinon.spy();
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => disposableStore.add(testObject.onEnablementChanged(target)))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace))
            .then(() => {
            assert_1.default.ok(target.calledOnce);
            assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
        });
    });
    test('test disable an extension for workspace when there is no workspace throws error', () => {
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkbenchState', workspace_js_1.WorkbenchState.EMPTY);
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => assert_1.default.fail('should throw an error'), error => assert_1.default.ok(error));
    });
    test('test enable an extension globally', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test enable an extension globally return truthy promise', async () => {
        await testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally);
        const value = await testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(value[0], true);
    });
    test('test enable an extension globally triggers change event', () => {
        const target = sinon.spy();
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => disposableStore.add(testObject.onEnablementChanged(target)))
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally))
            .then(() => {
            assert_1.default.ok(target.calledOnce);
            assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
        });
    });
    test('test enable an extension globally when already enabled return falsy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledGlobally)
            .then(value => assert_1.default.ok(!value[0]));
    });
    test('test enable an extension for workspace', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledWorkspace);
    });
    test('test enable an extension for workspace return truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(value => assert_1.default.ok(value));
    });
    test('test enable an extension for workspace triggers change event', () => {
        const target = sinon.spy();
        return testObject.setEnablement([aLocalExtension('pub.b')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => disposableStore.add(testObject.onEnablementChanged(target)))
            .then(() => testObject.setEnablement([aLocalExtension('pub.b')], extensionManagement_js_2.EnablementState.EnabledWorkspace))
            .then(() => {
            assert_1.default.ok(target.calledOnce);
            assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.b' });
        });
    });
    test('test enable an extension for workspace when already enabled return truthy promise', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.EnabledWorkspace)
            .then(value => assert_1.default.ok(value));
    });
    test('test enable an extension for workspace when disabled in workspace and gloablly', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledWorkspace);
    });
    test('test enable an extension globally when disabled in workspace and gloablly', async () => {
        const extension = aLocalExtension('pub.a');
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test enable an extension also enables dependencies', async () => {
        installed.push(...[aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'] }), aLocalExtension('pub.b')]);
        const target = installed[0];
        const dep = installed[1];
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([dep, target], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([target], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(target));
        assert_1.default.ok(testObject.isEnabled(dep));
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(dep), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test enable an extension in workspace with a dependency extension that has auth providers', async () => {
        installed.push(...[aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'] }), aLocalExtension('pub.b', { authentication: [{ id: 'a', label: 'a' }] })]);
        const target = installed[0];
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([target], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([target], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        assert_1.default.ok(testObject.isEnabled(target));
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledWorkspace);
    });
    test('test enable an extension with a dependency extension that cannot be enabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localWorkspaceDepExtension = aLocalExtension2('pub.b', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.b`) });
        const remoteWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace'], extensionDependencies: ['pub.b'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const remoteWorkspaceDepExtension = aLocalExtension2('pub.b', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(localWorkspaceDepExtension, remoteWorkspaceExtension, remoteWorkspaceDepExtension);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([remoteWorkspaceExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([remoteWorkspaceExtension], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(remoteWorkspaceExtension));
        assert_1.default.strictEqual(testObject.getEnablementState(remoteWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test enable an extension also enables packed extensions', async () => {
        installed.push(...[aLocalExtension2('pub.a', { extensionPack: ['pub.b'] }), aLocalExtension('pub.b')]);
        const target = installed[0];
        const dep = installed[1];
        await testObject.setEnablement([dep, target], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([target], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(target));
        assert_1.default.ok(testObject.isEnabled(dep));
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(dep), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test remove an extension from disablement list when uninstalled', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        didUninstallEvent.fire({ identifier: { id: 'pub.a' }, profileLocation: null });
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test isEnabled return false extension is disabled globally', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally)
            .then(() => assert_1.default.ok(!testObject.isEnabled(aLocalExtension('pub.a'))));
    });
    test('test isEnabled return false extension is disabled in workspace', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => assert_1.default.ok(!testObject.isEnabled(aLocalExtension('pub.a'))));
    });
    test('test isEnabled return true extension is not disabled', () => {
        return testObject.setEnablement([aLocalExtension('pub.a')], extensionManagement_js_2.EnablementState.DisabledWorkspace)
            .then(() => testObject.setEnablement([aLocalExtension('pub.c')], extensionManagement_js_2.EnablementState.DisabledGlobally))
            .then(() => assert_1.default.ok(testObject.isEnabled(aLocalExtension('pub.b'))));
    });
    test('test canChangeEnablement return false for language packs', () => {
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a', { localizations: [{ languageId: 'gr', translations: [{ id: 'vscode', path: 'path' }] }] })), false);
    });
    test('test canChangeEnablement return true for auth extension', () => {
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a', { authentication: [{ id: 'a', label: 'a' }] })), true);
    });
    test('test canChangeEnablement return true for auth extension when user data sync account does not depends on it', () => {
        instantiationService.stub(userDataSyncAccount_js_1.IUserDataSyncAccountService, {
            account: { authenticationProviderId: 'b' }
        });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a', { authentication: [{ id: 'a', label: 'a' }] })), true);
    });
    test('test canChangeEnablement return true for auth extension when user data sync account depends on it but auto sync is off', () => {
        instantiationService.stub(userDataSyncAccount_js_1.IUserDataSyncAccountService, {
            account: { authenticationProviderId: 'a' }
        });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a', { authentication: [{ id: 'a', label: 'a' }] })), true);
    });
    test('test canChangeEnablement return false for auth extension and user data sync account depends on it and auto sync is on', () => {
        instantiationService.stub(userDataSync_js_1.IUserDataSyncEnablementService, { isEnabled() { return true; } });
        instantiationService.stub(userDataSyncAccount_js_1.IUserDataSyncAccountService, {
            account: { authenticationProviderId: 'a' }
        });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a', { authentication: [{ id: 'a', label: 'a' }] })), false);
    });
    test('test canChangeWorkspaceEnablement return true', () => {
        assert_1.default.strictEqual(testObject.canChangeWorkspaceEnablement(aLocalExtension('pub.a')), true);
    });
    test('test canChangeWorkspaceEnablement return false if there is no workspace', () => {
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkbenchState', workspace_js_1.WorkbenchState.EMPTY);
        assert_1.default.strictEqual(testObject.canChangeWorkspaceEnablement(aLocalExtension('pub.a')), false);
    });
    test('test canChangeWorkspaceEnablement return false for auth extension', () => {
        assert_1.default.strictEqual(testObject.canChangeWorkspaceEnablement(aLocalExtension('pub.a', { authentication: [{ id: 'a', label: 'a' }] })), false);
    });
    test('test canChangeEnablement return false when extensions are disabled in environment', () => {
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: true });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a')), false);
    });
    test('test canChangeEnablement return false when the extension is disabled in environment', () => {
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a')), false);
    });
    test('test canChangeEnablement return true for system extensions when extensions are disabled in environment', () => {
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: true });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        const extension = aLocalExtension('pub.a', undefined, extensions_js_1.ExtensionType.System);
        assert_1.default.strictEqual(testObject.canChangeEnablement(extension), true);
    });
    test('test canChangeEnablement return false for system extension when extension is disabled in environment', () => {
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        const extension = aLocalExtension('pub.a', undefined, extensions_js_1.ExtensionType.System);
        assert_1.default.ok(!testObject.canChangeEnablement(extension));
    });
    test('test extension is disabled when disabled in environment', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByEnvironment);
    });
    test('test extension is enabled globally when enabled in environment', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is enabled workspace when enabled in environment', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledWorkspace);
    });
    test('test extension is enabled by environment when disabled globally', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledByEnvironment);
    });
    test('test extension is enabled by environment when disabled workspace', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledByEnvironment);
    });
    test('test extension is disabled by environment when also enabled in environment', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { disableExtensions: true, enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByEnvironment);
    });
    test('test canChangeEnablement return false when the extension is enabled in environment', () => {
        instantiationService.stub(environmentService_js_1.IWorkbenchEnvironmentService, { enableExtensions: ['pub.a'] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(aLocalExtension('pub.a')), false);
    });
    test('test extension does not support vitrual workspace is not enabled in virtual workspace', async () => {
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false } });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByVirtualWorkspace);
    });
    test('test web extension from web extension management server and does not support vitrual workspace is enabled in virtual workspace', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(null, anExtensionManagementServer('vscode-remote', instantiationService), anExtensionManagementServer('web', instantiationService)));
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false }, browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'web' }) });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test web extension from remote extension management server and does not support vitrual workspace is disabled in virtual workspace', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(null, anExtensionManagementServer('vscode-remote', instantiationService), anExtensionManagementServer('web', instantiationService)));
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false }, browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByVirtualWorkspace);
    });
    test('test enable a remote workspace extension and local ui extension that is a dependency of remote', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localUIExtension = aLocalExtension2('pub.a', { main: 'main.js', extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteUIExtension = aLocalExtension2('pub.a', { main: 'main.js', extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        const target = aLocalExtension2('pub.b', { main: 'main.js', extensionDependencies: ['pub.a'] }, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: 'vscode-remote' }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        installed.push(localUIExtension, remoteUIExtension, target);
        await testObject.setEnablement([target, localUIExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([target, localUIExtension], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(target));
        assert_1.default.ok(testObject.isEnabled(localUIExtension));
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(localUIExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test enable a remote workspace extension also enables its dependency in local', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localUIExtension = aLocalExtension2('pub.a', { main: 'main.js', extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteUIExtension = aLocalExtension2('pub.a', { main: 'main.js', extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        const target = aLocalExtension2('pub.b', { main: 'main.js', extensionDependencies: ['pub.a'] }, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: 'vscode-remote' }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        installed.push(localUIExtension, remoteUIExtension, target);
        await testObject.setEnablement([target, localUIExtension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([target], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.ok(testObject.isEnabled(target));
        assert_1.default.ok(testObject.isEnabled(localUIExtension));
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(localUIExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test canChangeEnablement return false when extension is disabled in virtual workspace', () => {
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false } });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.canChangeEnablement(extension));
    });
    test('test extension does not support vitrual workspace is enabled in normal workspace', async () => {
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false } });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA') }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension supports virtual workspace is enabled in virtual workspace', async () => {
        const extension = aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: true } });
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension does not support untrusted workspaces is disabled in untrusted workspace', () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByTrustRequirement);
    });
    test('test canChangeEnablement return true when extension is disabled by workspace trust', () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.canChangeEnablement(extension));
    });
    test('test extension supports untrusted workspaces is enabled in untrusted workspace', () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: true } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension does not support untrusted workspaces is enabled in trusted workspace', () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: '' } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return true; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension supports untrusted workspaces is enabled in trusted workspace', () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: true } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return true; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension without any value for virtual worksapce is enabled in virtual workspace', async () => {
        const extension = aLocalExtension2('pub.a');
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(extension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test local workspace extension is disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.a`) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test local workspace + ui extension is enabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace', 'ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test local ui extension is not disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test canChangeEnablement return true when the local workspace extension is disabled by kind', () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.a`) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(localWorkspaceExtension), false);
    });
    test('test canChangeEnablement return true for local ui extension', () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(localWorkspaceExtension), true);
    });
    test('test remote ui extension is disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test remote ui+workspace extension is disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui', 'workspace'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test remote ui extension is disabled by kind when there is no local server', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(null, anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(!testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test remote workspace extension is not disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.ok(testObject.isEnabled(localWorkspaceExtension));
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test canChangeEnablement return true when the remote ui extension is disabled by kind', () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(localWorkspaceExtension), false);
    });
    test('test canChangeEnablement return true for remote workspace extension', () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { extensionKind: ['workspace'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.canChangeEnablement(localWorkspaceExtension), true);
    });
    test('test web extension on local server is disabled by kind when web worker is not enabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`) });
        instantiationService.get(configuration_js_1.IConfigurationService).setUserConfiguration('extensions', { webWorker: false });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(localWorkspaceExtension), false);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test web extension on local server is not disabled by kind when web worker is enabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`) });
        instantiationService.get(configuration_js_1.IConfigurationService).setUserConfiguration('extensions', { webWorker: true });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(localWorkspaceExtension), true);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test web extension on remote server is disabled by kind when web worker is not enabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        instantiationService.get(configuration_js_1.IConfigurationService).setUserConfiguration('extensions', { webWorker: false });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(localWorkspaceExtension), false);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test web extension on remote server is disabled by kind when web worker is enabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        instantiationService.get(configuration_js_1.IConfigurationService).setUserConfiguration('extensions', { webWorker: true });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(localWorkspaceExtension), false);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
    });
    test('test web extension on remote server is enabled in web', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), anExtensionManagementServer('web', instantiationService)));
        const localWorkspaceExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'vscode-remote' }) });
        instantiationService.get(configuration_js_1.IConfigurationService).setUserConfiguration('extensions', { webWorker: false });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(localWorkspaceExtension), true);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(localWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test web extension on web server is not disabled by kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), anExtensionManagementServer('web', instantiationService)));
        const webExtension = aLocalExtension2('pub.a', { browser: 'browser.js' }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: 'web' }) });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.isEnabled(webExtension), true);
        assert_1.default.deepStrictEqual(testObject.getEnablementState(webExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test state of multipe extensions', async () => {
        installed.push(...[aLocalExtension('pub.a'), aLocalExtension('pub.b'), aLocalExtension('pub.c'), aLocalExtension('pub.d'), aLocalExtension('pub.e')]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([installed[0]], extensionManagement_js_2.EnablementState.DisabledGlobally);
        await testObject.setEnablement([installed[1]], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        await testObject.setEnablement([installed[2]], extensionManagement_js_2.EnablementState.EnabledWorkspace);
        await testObject.setEnablement([installed[3]], extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.deepStrictEqual(testObject.getEnablementStates(installed), [extensionManagement_js_2.EnablementState.DisabledGlobally, extensionManagement_js_2.EnablementState.DisabledWorkspace, extensionManagement_js_2.EnablementState.EnabledWorkspace, extensionManagement_js_2.EnablementState.EnabledGlobally, extensionManagement_js_2.EnablementState.EnabledGlobally]);
    });
    test('test extension is disabled by dependency if it has a dependency that is disabled', async () => {
        installed.push(...[aLocalExtension2('pub.a'), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([installed[0]], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(installed[1]), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test extension is disabled by dependency if it has a dependency that is disabled by virtual workspace', async () => {
        installed.push(...[aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false } }), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'], capabilities: { virtualWorkspaces: true } })]);
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(installed[0]), extensionManagement_js_2.EnablementState.DisabledByVirtualWorkspace);
        assert_1.default.strictEqual(testObject.getEnablementState(installed[1]), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test canChangeEnablement return false when extension is disabled by dependency if it has a dependency that is disabled by virtual workspace', async () => {
        installed.push(...[aLocalExtension2('pub.a', { capabilities: { virtualWorkspaces: false } }), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'], capabilities: { virtualWorkspaces: true } })]);
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, 'getWorkspace', { folders: [{ uri: uri_js_1.URI.file('worskapceA').with(({ scheme: 'virtual' })) }] });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.ok(!testObject.canChangeEnablement(installed[1]));
    });
    test('test extension is disabled by dependency if it has a dependency that is disabled by workspace trust', async () => {
        installed.push(...[aLocalExtension2('pub.a', { main: 'hello.js', capabilities: { untrustedWorkspaces: { supported: false, description: '' } } }), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'], capabilities: { untrustedWorkspaces: { supported: true } } })]);
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(installed[0]), extensionManagement_js_2.EnablementState.DisabledByTrustRequirement);
        assert_1.default.strictEqual(testObject.getEnablementState(installed[1]), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test extension is not disabled by dependency if it has a dependency that is disabled by extension kind', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, anExtensionManagementServerService(anExtensionManagementServer('vscode-local', instantiationService), anExtensionManagementServer('vscode-remote', instantiationService), null));
        const localUIExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const remoteUIExtension = aLocalExtension2('pub.a', { extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const remoteWorkspaceExtension = aLocalExtension2('pub.n', { extensionKind: ['workspace'], extensionDependencies: ['pub.a'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(localUIExtension, remoteUIExtension, remoteWorkspaceExtension);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(localUIExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(remoteUIExtension), extensionManagement_js_2.EnablementState.DisabledByExtensionKind);
        assert_1.default.strictEqual(testObject.getEnablementState(remoteWorkspaceExtension), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test canChangeEnablement return false when extension is disabled by dependency if it has a dependency that is disabled by workspace trust', async () => {
        installed.push(...[aLocalExtension2('pub.a', { main: 'hello.js', capabilities: { untrustedWorkspaces: { supported: false, description: '' } } }), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'], capabilities: { untrustedWorkspaces: { supported: true } } })]);
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.deepEqual(testObject.canChangeEnablement(installed[1]), false);
    });
    test('test canChangeEnablement return false when extension is disabled by dependency if it has a dependency that is disabled globally', async () => {
        installed.push(...[aLocalExtension2('pub.a', {}), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([installed[0]], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.deepEqual(testObject.canChangeEnablement(installed[1]), false);
    });
    test('test canChangeEnablement return false when extension is disabled by dependency if it has a dependency that is disabled workspace', async () => {
        installed.push(...[aLocalExtension2('pub.a', {}), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([installed[0]], extensionManagement_js_2.EnablementState.DisabledWorkspace);
        assert_1.default.deepEqual(testObject.canChangeEnablement(installed[1]), false);
    });
    test('test extension is not disabled by dependency even if it has a dependency that is disabled when installed extensions are not set', async () => {
        await testObject.setEnablement([aLocalExtension2('pub.a')], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] })), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is disabled by dependency if it has a dependency that is disabled when all extensions are passed', async () => {
        installed.push(...[aLocalExtension2('pub.a'), aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([installed[0]], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.deepStrictEqual(testObject.getEnablementStates(installed), [extensionManagement_js_2.EnablementState.DisabledGlobally, extensionManagement_js_2.EnablementState.DisabledByExtensionDependency]);
    });
    test('test extension is not disabled when it has a missing dependency', async () => {
        const target = aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] });
        installed.push(target);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is not disabled when it has a dependency in another server', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const target = aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'], extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const depdencyOnAnotherServer = aLocalExtension2('pub.b', {}, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(...[target, depdencyOnAnotherServer]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is enabled when it has a dependency in another server which is disabled', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const target = aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'], extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const depdencyOnAnotherServer = aLocalExtension2('pub.b', {}, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(...[target, depdencyOnAnotherServer]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([depdencyOnAnotherServer], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is enabled when it has a dependency in another server which is disabled and with no exports and no main and no browser entrypoints', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const target = aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'], extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const depdencyOnAnotherServer = aLocalExtension2('pub.b', { api: 'none' }, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(...[target, depdencyOnAnotherServer]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([depdencyOnAnotherServer], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test extension is disabled by dependency when it has a dependency in another server  which is disabled and with no exports and has main entry point', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const target = aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'], extensionKind: ['ui'] }, { location: uri_js_1.URI.file(`pub.a`) });
        const depdencyOnAnotherServer = aLocalExtension2('pub.b', { api: 'none', main: 'main.js' }, { location: uri_js_1.URI.file(`pub.b`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        installed.push(...[target, depdencyOnAnotherServer]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([depdencyOnAnotherServer], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test extension is disabled by dependency when it has a dependency in another server  which is disabled and with no exports and has browser entry point', async () => {
        instantiationService.stub(extensionManagement_js_2.IExtensionManagementServerService, aMultiExtensionManagementServerService(instantiationService));
        const target = aLocalExtension2('pub.a', { extensionDependencies: ['pub.b'] }, { location: uri_js_1.URI.file(`pub.a`).with({ scheme: network_js_1.Schemas.vscodeRemote }) });
        const depdencyOnAnotherServer = aLocalExtension2('pub.b', { api: 'none', browser: 'browser.js', extensionKind: 'ui' }, { location: uri_js_1.URI.file(`pub.b`) });
        installed.push(...[target, depdencyOnAnotherServer]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        await testObject.setEnablement([depdencyOnAnotherServer], extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test extension is disabled by invalidity', async () => {
        const target = aLocalExtension2('pub.b', {}, { isValid: false });
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByInvalidExtension);
    });
    test('test extension is disabled by dependency when it has a dependency that is invalid', async () => {
        const target = aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] });
        installed.push(...[target, aLocalExtension2('pub.a', {}, { isValid: false })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
    });
    test('test extension is enabled when its dependency becomes valid', async () => {
        const extension = aLocalExtension2('pub.b', { extensionDependencies: ['pub.a'] });
        installed.push(...[extension, aLocalExtension2('pub.a', {}, { isValid: false })]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledByExtensionDependency);
        const target = sinon.spy();
        disposableStore.add(testObject.onEnablementChanged(target));
        const validExtension = aLocalExtension2('pub.a');
        didInstallEvent.fire([{
                identifier: validExtension.identifier,
                operation: extensionManagement_js_1.InstallOperation.Install,
                source: validExtension.location,
                profileLocation: validExtension.location,
                local: validExtension,
            }]);
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.EnabledGlobally);
        assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.b' });
    });
    test('test override workspace to trusted when getting extensions enablements', async () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return false; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementStates([extension], { trusted: true })[0], extensionManagement_js_2.EnablementState.EnabledGlobally);
    });
    test('test override workspace to not trusted when getting extensions enablements', async () => {
        const extension = aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } });
        instantiationService.stub(workspaceTrust_js_1.IWorkspaceTrustManagementService, { isWorkspaceTrusted() { return true; } });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementStates([extension], { trusted: false })[0], extensionManagement_js_2.EnablementState.DisabledByTrustRequirement);
    });
    test('test update extensions enablements on trust change triggers change events for extensions depending on workspace trust', async () => {
        installed.push(...[
            aLocalExtension2('pub.a', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } }),
            aLocalExtension2('pub.b', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: true } } }),
            aLocalExtension2('pub.c', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: false, description: 'hello' } } }),
            aLocalExtension2('pub.d', { main: 'main.js', capabilities: { untrustedWorkspaces: { supported: true } } }),
        ]);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        const target = sinon.spy();
        disposableStore.add(testObject.onEnablementChanged(target));
        await testObject.updateExtensionsEnablementsWhenWorkspaceTrustChanges();
        assert_1.default.strictEqual(target.args[0][0].length, 2);
        assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
        assert_1.default.deepStrictEqual(target.args[0][0][1].identifier, { id: 'pub.c' });
    });
    test('test adding an extension that was disabled', async () => {
        const extension = aLocalExtension('pub.a');
        installed.push(extension);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.setEnablement([extension], extensionManagement_js_2.EnablementState.DisabledGlobally);
        const target = sinon.spy();
        disposableStore.add(testObject.onEnablementChanged(target));
        didChangeProfileExtensionsEvent.fire({ added: [extension], removed: [] });
        assert_1.default.ok(!testObject.isEnabled(extension));
        assert_1.default.strictEqual(testObject.getEnablementState(extension), extensionManagement_js_2.EnablementState.DisabledGlobally);
        assert_1.default.strictEqual(target.args[0][0].length, 1);
        assert_1.default.deepStrictEqual(target.args[0][0][0].identifier, { id: 'pub.a' });
    });
    test('test extension is disabled by allowed list', async () => {
        const target = aLocalExtension2('unallowed.extension');
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByAllowlist);
    });
    test('test extension is disabled by malicious', async () => {
        malicious.push({ id: 'malicious.extensionA' });
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        await testObject.waitUntilInitialized();
        const target = aLocalExtension2('malicious.extensionA');
        assert_1.default.strictEqual(testObject.getEnablementState(target), extensionManagement_js_2.EnablementState.DisabledByMalicious);
    });
    test('test installed malicious extension triggers change event', async () => {
        testObject.dispose();
        malicious.push({ id: 'malicious.extensionB' });
        const local = aLocalExtension2('malicious.extensionB');
        installed.push(local);
        testObject = disposableStore.add(new TestExtensionEnablementService(instantiationService));
        assert_1.default.strictEqual(testObject.getEnablementState(local), extensionManagement_js_2.EnablementState.EnabledGlobally);
        const promise = event_js_1.Event.toPromise(testObject.onEnablementChanged);
        const result = await promise;
        assert_1.default.deepStrictEqual(result[0], local);
        assert_1.default.strictEqual(testObject.getEnablementState(local), extensionManagement_js_2.EnablementState.DisabledByMalicious);
    });
});
function anExtensionManagementServer(authority, instantiationService) {
    return {
        id: authority,
        label: authority,
        extensionManagementService: instantiationService.get(extensionManagement_js_1.IExtensionManagementService),
    };
}
function aMultiExtensionManagementServerService(instantiationService) {
    const localExtensionManagementServer = anExtensionManagementServer('vscode-local', instantiationService);
    const remoteExtensionManagementServer = anExtensionManagementServer('vscode-remote', instantiationService);
    return anExtensionManagementServerService(localExtensionManagementServer, remoteExtensionManagementServer, null);
}
function anExtensionManagementServerService(localExtensionManagementServer, remoteExtensionManagementServer, webExtensionManagementServer) {
    return {
        _serviceBrand: undefined,
        localExtensionManagementServer,
        remoteExtensionManagementServer,
        webExtensionManagementServer,
        getExtensionManagementServer: (extension) => {
            if (extension.location.scheme === network_js_1.Schemas.file) {
                return localExtensionManagementServer;
            }
            if (extension.location.scheme === network_js_1.Schemas.vscodeRemote) {
                return remoteExtensionManagementServer;
            }
            return webExtensionManagementServer;
        },
        getExtensionInstallLocation(extension) {
            const server = this.getExtensionManagementServer(extension);
            return server === remoteExtensionManagementServer ? extensionManagement_js_2.ExtensionInstallLocation.Remote
                : server === webExtensionManagementServer ? extensionManagement_js_2.ExtensionInstallLocation.Web
                    : extensionManagement_js_2.ExtensionInstallLocation.Local;
        }
    };
}
function aLocalExtension(id, contributes, type) {
    return aLocalExtension2(id, contributes ? { contributes } : {}, (0, types_js_1.isUndefinedOrNull)(type) ? {} : { type });
}
function aLocalExtension2(id, manifest = {}, properties = {}) {
    const [publisher, name] = id.split('.');
    manifest = { name, publisher, ...manifest };
    properties = {
        identifier: { id },
        location: uri_js_1.URI.file(`pub.${name}`),
        galleryIdentifier: { id, uuid: undefined },
        type: extensions_js_1.ExtensionType.User,
        ...properties,
        isValid: properties.isValid ?? true,
    };
    properties.isBuiltin = properties.type === extensions_js_1.ExtensionType.System;
    return Object.create({ manifest, ...properties });
}
