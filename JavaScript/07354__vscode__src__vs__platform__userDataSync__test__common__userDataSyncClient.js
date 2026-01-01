"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestUserDataSyncUtilService = exports.UserDataSyncTestServer = exports.UserDataSyncClient = void 0;
const buffer_js_1 = require("../../../../base/common/buffer.js");
const event_js_1 = require("../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const uuid_js_1 = require("../../../../base/common/uuid.js");
const configuration_js_1 = require("../../../configuration/common/configuration.js");
const configurationService_js_1 = require("../../../configuration/common/configurationService.js");
const environment_js_1 = require("../../../environment/common/environment.js");
const extensionEnablementService_js_1 = require("../../../extensionManagement/common/extensionEnablementService.js");
const extensionManagement_js_1 = require("../../../extensionManagement/common/extensionManagement.js");
const files_js_1 = require("../../../files/common/files.js");
const fileService_js_1 = require("../../../files/common/fileService.js");
const inMemoryFilesystemProvider_js_1 = require("../../../files/common/inMemoryFilesystemProvider.js");
const instantiationServiceMock_js_1 = require("../../../instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../log/common/log.js");
const product_js_1 = __importDefault(require("../../../product/common/product.js"));
const productService_js_1 = require("../../../product/common/productService.js");
const request_js_1 = require("../../../request/common/request.js");
const storage_js_1 = require("../../../storage/common/storage.js");
const telemetry_js_1 = require("../../../telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../telemetry/common/telemetryUtils.js");
const uriIdentity_js_1 = require("../../../uriIdentity/common/uriIdentity.js");
const uriIdentityService_js_1 = require("../../../uriIdentity/common/uriIdentityService.js");
const extensionStorage_js_1 = require("../../../extensionManagement/common/extensionStorage.js");
const ignoredExtensions_js_1 = require("../../common/ignoredExtensions.js");
const userDataSync_js_1 = require("../../common/userDataSync.js");
const userDataSyncAccount_js_1 = require("../../common/userDataSyncAccount.js");
const userDataSyncLocalStoreService_js_1 = require("../../common/userDataSyncLocalStoreService.js");
const userDataSyncMachines_js_1 = require("../../common/userDataSyncMachines.js");
const userDataSyncEnablementService_js_1 = require("../../common/userDataSyncEnablementService.js");
const userDataSyncService_js_1 = require("../../common/userDataSyncService.js");
const userDataSyncStoreService_js_1 = require("../../common/userDataSyncStoreService.js");
const userDataProfile_js_1 = require("../../../userDataProfile/common/userDataProfile.js");
const policy_js_1 = require("../../../policy/common/policy.js");
const userDataProfileStorageService_js_1 = require("../../../userDataProfile/common/userDataProfileStorageService.js");
const userDataProfileStorageService_test_js_1 = require("../../../userDataProfile/test/common/userDataProfileStorageService.test.js");
class UserDataSyncClient extends lifecycle_js_1.Disposable {
    constructor(testServer = new UserDataSyncTestServer()) {
        super();
        this.testServer = testServer;
        this.instantiationService = this._register(new instantiationServiceMock_js_1.TestInstantiationService());
    }
    async setUp(empty = false) {
        this._register((0, userDataSync_js_1.registerConfiguration)());
        const logService = this.instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
        const userRoamingDataHome = uri_js_1.URI.file('userdata').with({ scheme: network_js_1.Schemas.inMemory });
        const userDataSyncHome = (0, resources_js_1.joinPath)(userRoamingDataHome, '.sync');
        const environmentService = this.instantiationService.stub(environment_js_1.IEnvironmentService, {
            userDataSyncHome,
            userRoamingDataHome,
            cacheHome: (0, resources_js_1.joinPath)(userRoamingDataHome, 'cache'),
            argvResource: (0, resources_js_1.joinPath)(userRoamingDataHome, 'argv.json'),
            sync: 'on',
        });
        this.instantiationService.stub(productService_js_1.IProductService, {
            _serviceBrand: undefined, ...product_js_1.default, ...{
                'configurationSync.store': {
                    url: this.testServer.url,
                    stableUrl: this.testServer.url,
                    insidersUrl: this.testServer.url,
                    canSwitch: false,
                    authenticationProviders: { 'test': { scopes: [] } }
                }
            }
        });
        const fileService = this._register(new fileService_js_1.FileService(logService));
        this._register(fileService.registerProvider(network_js_1.Schemas.inMemory, this._register(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider())));
        this._register(fileService.registerProvider(userDataSync_js_1.USER_DATA_SYNC_SCHEME, this._register(new inMemoryFilesystemProvider_js_1.InMemoryFileSystemProvider())));
        this.instantiationService.stub(files_js_1.IFileService, fileService);
        const uriIdentityService = this._register(this.instantiationService.createInstance(uriIdentityService_js_1.UriIdentityService));
        this.instantiationService.stub(uriIdentity_js_1.IUriIdentityService, uriIdentityService);
        const userDataProfilesService = this._register(new userDataProfile_js_1.InMemoryUserDataProfilesService(environmentService, fileService, uriIdentityService, logService));
        this.instantiationService.stub(userDataProfile_js_1.IUserDataProfilesService, userDataProfilesService);
        const storageService = this._register(new TestStorageService(userDataProfilesService.defaultProfile));
        this.instantiationService.stub(storage_js_1.IStorageService, this._register(storageService));
        this.instantiationService.stub(userDataProfileStorageService_js_1.IUserDataProfileStorageService, this._register(new userDataProfileStorageService_test_js_1.TestUserDataProfileStorageService(false, storageService)));
        const configurationService = this._register(new configurationService_js_1.ConfigurationService(userDataProfilesService.defaultProfile.settingsResource, fileService, new policy_js_1.NullPolicyService(), logService));
        await configurationService.initialize();
        this.instantiationService.stub(configuration_js_1.IConfigurationService, configurationService);
        this.instantiationService.stub(request_js_1.IRequestService, this.testServer);
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncLogService, logService);
        this.instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncStoreManagementService, this._register(this.instantiationService.createInstance(userDataSyncStoreService_js_1.UserDataSyncStoreManagementService)));
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncStoreService, this._register(this.instantiationService.createInstance(userDataSyncStoreService_js_1.UserDataSyncStoreService)));
        const userDataSyncAccountService = this._register(this.instantiationService.createInstance(userDataSyncAccount_js_1.UserDataSyncAccountService));
        await userDataSyncAccountService.updateAccount({ authenticationProviderId: 'authenticationProviderId', token: 'token' });
        this.instantiationService.stub(userDataSyncAccount_js_1.IUserDataSyncAccountService, userDataSyncAccountService);
        this.instantiationService.stub(userDataSyncMachines_js_1.IUserDataSyncMachinesService, this._register(this.instantiationService.createInstance(userDataSyncMachines_js_1.UserDataSyncMachinesService)));
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncLocalStoreService, this._register(this.instantiationService.createInstance(userDataSyncLocalStoreService_js_1.UserDataSyncLocalStoreService)));
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncUtilService, new TestUserDataSyncUtilService());
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncEnablementService, this._register(this.instantiationService.createInstance(userDataSyncEnablementService_js_1.UserDataSyncEnablementService)));
        this.instantiationService.stub(extensionManagement_js_1.IExtensionManagementService, {
            async getInstalled() { return []; },
            onDidInstallExtensions: new event_js_1.Emitter().event,
            onDidUninstallExtension: new event_js_1.Emitter().event,
        });
        this.instantiationService.stub(extensionManagement_js_1.IGlobalExtensionEnablementService, this._register(this.instantiationService.createInstance(extensionEnablementService_js_1.GlobalExtensionEnablementService)));
        this.instantiationService.stub(extensionStorage_js_1.IExtensionStorageService, this._register(this.instantiationService.createInstance(extensionStorage_js_1.ExtensionStorageService)));
        this.instantiationService.stub(ignoredExtensions_js_1.IIgnoredExtensionsManagementService, this.instantiationService.createInstance(ignoredExtensions_js_1.IgnoredExtensionsManagementService));
        this.instantiationService.stub(extensionManagement_js_1.IExtensionGalleryService, {
            isEnabled() { return true; },
            async getCompatibleExtension() { return null; }
        });
        this.instantiationService.stub(userDataSync_js_1.IUserDataSyncService, this._register(this.instantiationService.createInstance(userDataSyncService_js_1.UserDataSyncService)));
        if (!empty) {
            await fileService.writeFile(userDataProfilesService.defaultProfile.settingsResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({})));
            await fileService.writeFile(userDataProfilesService.defaultProfile.keybindingsResource, buffer_js_1.VSBuffer.fromString(JSON.stringify([])));
            await fileService.writeFile((0, resources_js_1.joinPath)(userDataProfilesService.defaultProfile.snippetsHome, 'c.json'), buffer_js_1.VSBuffer.fromString(`{}`));
            await fileService.writeFile((0, resources_js_1.joinPath)(userDataProfilesService.defaultProfile.promptsHome, 'c.prompt.md'), buffer_js_1.VSBuffer.fromString(' '));
            await fileService.writeFile(userDataProfilesService.defaultProfile.tasksResource, buffer_js_1.VSBuffer.fromString(`{}`));
            await fileService.writeFile(environmentService.argvResource, buffer_js_1.VSBuffer.fromString(JSON.stringify({ 'locale': 'en' })));
        }
        await configurationService.reloadConfiguration();
        // `prompts` resource is disabled by default, so enable it for tests
        this.instantiationService
            .get(userDataSync_js_1.IUserDataSyncEnablementService)
            .setResourceEnablement(userDataSync_js_1.SyncResource.Prompts, true);
    }
    async sync() {
        await (await this.instantiationService.get(userDataSync_js_1.IUserDataSyncService).createSyncTask(null)).run();
    }
    read(resource, collection) {
        return this.instantiationService.get(userDataSync_js_1.IUserDataSyncStoreService).readResource(resource, null, collection);
    }
    async getLatestRef(resource) {
        const manifest = await this._getResourceManifest();
        return manifest?.[resource] ?? null;
    }
    async _getResourceManifest() {
        const manifest = await this.instantiationService.get(userDataSync_js_1.IUserDataSyncStoreService).manifest(null);
        return manifest?.latest ?? null;
    }
    getSynchronizer(source) {
        return this.instantiationService.get(userDataSync_js_1.IUserDataSyncService).getOrCreateActiveProfileSynchronizer(this.instantiationService.get(userDataProfile_js_1.IUserDataProfilesService).defaultProfile, undefined).enabled.find(s => s.resource === source);
    }
}
exports.UserDataSyncClient = UserDataSyncClient;
const ALL_SERVER_RESOURCES = [...userDataSync_js_1.ALL_SYNC_RESOURCES, 'machines'];
class UserDataSyncTestServer {
    get requests() { return this._requests; }
    get requestsWithAllHeaders() { return this._requestsWithAllHeaders; }
    get responses() { return this._responses; }
    reset() { this._requests = []; this._responses = []; this._requestsWithAllHeaders = []; }
    constructor(rateLimit = Number.MAX_SAFE_INTEGER, retryAfter) {
        this.rateLimit = rateLimit;
        this.retryAfter = retryAfter;
        this.url = 'http://host:3000';
        this.session = null;
        this.collections = new Map();
        this.data = new Map();
        this._requests = [];
        this._requestsWithAllHeaders = [];
        this._responses = [];
        this.manifestRef = 0;
        this.collectionCounter = 0;
    }
    async resolveProxy(url) { return url; }
    async lookupAuthorization(authInfo) { return undefined; }
    async lookupKerberosAuthorization(url) { return undefined; }
    async loadCertificates() { return []; }
    async request(options, token) {
        if (this._requests.length === this.rateLimit) {
            return this.toResponse(429, this.retryAfter ? { 'retry-after': `${this.retryAfter}` } : undefined);
        }
        const headers = {};
        if (options.headers) {
            if (options.headers['If-None-Match']) {
                headers['If-None-Match'] = options.headers['If-None-Match'];
            }
            if (options.headers['If-Match']) {
                headers['If-Match'] = options.headers['If-Match'];
            }
        }
        this._requests.push({ url: options.url, type: options.type, headers });
        this._requestsWithAllHeaders.push({ url: options.url, type: options.type, headers: options.headers });
        const requestContext = await this.doRequest(options);
        this._responses.push({ status: requestContext.res.statusCode });
        return requestContext;
    }
    async doRequest(options) {
        const versionUrl = `${this.url}/v1/`;
        const relativePath = options.url.indexOf(versionUrl) === 0 ? options.url.substring(versionUrl.length) : undefined;
        const segments = relativePath ? relativePath.split('/') : [];
        if (options.type === 'GET' && segments.length === 1 && segments[0] === 'manifest') {
            return this.getManifest(options.headers);
        }
        if (options.type === 'GET' && segments.length === 3 && segments[0] === 'resource') {
            return this.getResourceData(undefined, segments[1], segments[2] === 'latest' ? undefined : segments[2], options.headers);
        }
        if (options.type === 'POST' && segments.length === 2 && segments[0] === 'resource') {
            return this.writeData(undefined, segments[1], options.data, options.headers);
        }
        // resources in collection
        if (options.type === 'GET' && segments.length === 5 && segments[0] === 'collection' && segments[2] === 'resource') {
            return this.getResourceData(segments[1], segments[3], segments[4] === 'latest' ? undefined : segments[4], options.headers);
        }
        if (options.type === 'POST' && segments.length === 4 && segments[0] === 'collection' && segments[2] === 'resource') {
            return this.writeData(segments[1], segments[3], options.data, options.headers);
        }
        if (options.type === 'DELETE' && segments.length === 2 && segments[0] === 'resource') {
            return this.deleteResourceData(undefined, segments[1]);
        }
        if (options.type === 'DELETE' && segments.length === 1 && segments[0] === 'resource') {
            return this.clear(options.headers);
        }
        if (options.type === 'DELETE' && segments[0] === 'collection') {
            return this.toResponse(204);
        }
        if (options.type === 'POST' && segments.length === 1 && segments[0] === 'collection') {
            return this.createCollection();
        }
        return this.toResponse(501);
    }
    async getManifest(headers) {
        if (this.session) {
            const latest = Object.create({});
            this.data.forEach((value, key) => latest[key] = value.ref);
            let collections = undefined;
            if (this.collectionCounter) {
                collections = {};
                for (let collectionId = 1; collectionId <= this.collectionCounter; collectionId++) {
                    const collectionData = this.collections.get(`${collectionId}`);
                    if (collectionData) {
                        const latest = Object.create({});
                        collectionData.forEach((value, key) => latest[key] = value.ref);
                        collections[`${collectionId}`] = { latest };
                    }
                }
            }
            const manifest = { session: this.session, latest, collections, ref: '1' };
            return this.toResponse(200, { 'Content-Type': 'application/json', etag: `${this.manifestRef++}` }, JSON.stringify(manifest));
        }
        return this.toResponse(204, { etag: `${this.manifestRef++}` });
    }
    async getResourceData(collection, resource, ref, headers = {}) {
        const collectionData = collection ? this.collections.get(collection) : this.data;
        if (!collectionData) {
            return this.toResponse(501);
        }
        const resourceKey = ALL_SERVER_RESOURCES.find(key => key === resource);
        if (resourceKey) {
            const data = collectionData.get(resourceKey);
            if (ref && data?.ref !== ref) {
                return this.toResponse(404);
            }
            if (!data) {
                return this.toResponse(204, { etag: '0' });
            }
            if (headers['If-None-Match'] === data.ref) {
                return this.toResponse(304);
            }
            return this.toResponse(200, { etag: data.ref }, data.content || '');
        }
        return this.toResponse(204);
    }
    async writeData(collection, resource, content = '', headers = {}) {
        if (!this.session) {
            this.session = (0, uuid_js_1.generateUuid)();
        }
        const collectionData = collection ? this.collections.get(collection) : this.data;
        if (!collectionData) {
            return this.toResponse(501);
        }
        const resourceKey = ALL_SERVER_RESOURCES.find(key => key === resource);
        if (resourceKey) {
            const data = collectionData.get(resourceKey);
            if (headers['If-Match'] !== undefined && headers['If-Match'] !== (data ? data.ref : '0')) {
                return this.toResponse(412);
            }
            const ref = `${parseInt(data?.ref || '0') + 1}`;
            collectionData.set(resourceKey, { ref, content });
            return this.toResponse(200, { etag: ref });
        }
        return this.toResponse(204);
    }
    async deleteResourceData(collection, resource, headers = {}) {
        const collectionData = collection ? this.collections.get(collection) : this.data;
        if (!collectionData) {
            return this.toResponse(501);
        }
        const resourceKey = ALL_SERVER_RESOURCES.find(key => key === resource);
        if (resourceKey) {
            collectionData.delete(resourceKey);
            return this.toResponse(200);
        }
        return this.toResponse(404);
    }
    async createCollection() {
        const collectionId = `${++this.collectionCounter}`;
        this.collections.set(collectionId, new Map());
        return this.toResponse(200, {}, collectionId);
    }
    async clear(headers) {
        this.collections.clear();
        this.data.clear();
        this.session = null;
        this.collectionCounter = 0;
        return this.toResponse(204);
    }
    toResponse(statusCode, headers, data) {
        return {
            res: {
                headers: headers || {},
                statusCode
            },
            stream: (0, buffer_js_1.bufferToStream)(buffer_js_1.VSBuffer.fromString(data || ''))
        };
    }
}
exports.UserDataSyncTestServer = UserDataSyncTestServer;
class TestUserDataSyncUtilService {
    async resolveDefaultCoreIgnoredSettings() {
        return (0, userDataSync_js_1.getDefaultIgnoredSettings)();
    }
    async resolveUserBindings(userbindings) {
        const keys = {};
        for (const keybinding of userbindings) {
            keys[keybinding] = keybinding;
        }
        return keys;
    }
    async resolveFormattingOptions(file) {
        return { eol: '\n', insertSpaces: false, tabSize: 4 };
    }
}
exports.TestUserDataSyncUtilService = TestUserDataSyncUtilService;
class TestStorageService extends storage_js_1.InMemoryStorageService {
    constructor(profileStorageProfile) {
        super();
        this.profileStorageProfile = profileStorageProfile;
    }
    hasScope(profile) {
        return this.profileStorageProfile.id === profile.id;
    }
}
