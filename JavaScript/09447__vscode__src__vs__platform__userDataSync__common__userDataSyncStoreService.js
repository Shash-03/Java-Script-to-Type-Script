"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestsSession = exports.UserDataSyncStoreService = exports.UserDataSyncStoreClient = exports.UserDataSyncStoreManagementService = exports.AbstractUserDataSyncStoreManagementService = void 0;
const async_js_1 = require("../../../base/common/async.js");
const cancellation_js_1 = require("../../../base/common/cancellation.js");
const errors_js_1 = require("../../../base/common/errors.js");
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const mime_js_1 = require("../../../base/common/mime.js");
const platform_js_1 = require("../../../base/common/platform.js");
const resources_js_1 = require("../../../base/common/resources.js");
const types_js_1 = require("../../../base/common/types.js");
const uri_js_1 = require("../../../base/common/uri.js");
const uuid_js_1 = require("../../../base/common/uuid.js");
const request_js_1 = require("../../request/common/request.js");
const serviceMachineId_js_1 = require("../../externalServices/common/serviceMachineId.js");
const storage_js_1 = require("../../storage/common/storage.js");
const userDataSync_js_1 = require("./userDataSync.js");
const CONFIGURATION_SYNC_STORE_KEY = 'configurationSync.store';
const SYNC_PREVIOUS_STORE = 'sync.previous.store';
const DONOT_MAKE_REQUESTS_UNTIL_KEY = 'sync.donot-make-requests-until';
const USER_SESSION_ID_KEY = 'sync.user-session-id';
const MACHINE_SESSION_ID_KEY = 'sync.machine-session-id';
const REQUEST_SESSION_LIMIT = 100;
const REQUEST_SESSION_INTERVAL = 1000 * 60 * 5; /* 5 minutes */
class AbstractUserDataSyncStoreManagementService extends lifecycle_js_1.Disposable {
    get userDataSyncStore() { return this._userDataSyncStore; }
    get userDataSyncStoreType() {
        return this.storageService.get(userDataSync_js_1.SYNC_SERVICE_URL_TYPE, storage_js_1.StorageScope.APPLICATION);
    }
    set userDataSyncStoreType(type) {
        this.storageService.store(userDataSync_js_1.SYNC_SERVICE_URL_TYPE, type, storage_js_1.StorageScope.APPLICATION, platform_js_1.isWeb ? storage_js_1.StorageTarget.USER /* sync in web */ : storage_js_1.StorageTarget.MACHINE);
    }
    constructor(productService, configurationService, storageService) {
        super();
        this.productService = productService;
        this.configurationService = configurationService;
        this.storageService = storageService;
        this._onDidChangeUserDataSyncStore = this._register(new event_js_1.Emitter());
        this.onDidChangeUserDataSyncStore = this._onDidChangeUserDataSyncStore.event;
        this.updateUserDataSyncStore();
        const disposable = this._register(new lifecycle_js_1.DisposableStore());
        this._register(event_js_1.Event.filter(storageService.onDidChangeValue(storage_js_1.StorageScope.APPLICATION, userDataSync_js_1.SYNC_SERVICE_URL_TYPE, disposable), () => this.userDataSyncStoreType !== this.userDataSyncStore?.type, disposable)(() => this.updateUserDataSyncStore()));
    }
    updateUserDataSyncStore() {
        this._userDataSyncStore = this.toUserDataSyncStore(this.productService[CONFIGURATION_SYNC_STORE_KEY]);
        this._onDidChangeUserDataSyncStore.fire();
    }
    toUserDataSyncStore(configurationSyncStore) {
        if (!configurationSyncStore) {
            return undefined;
        }
        // Check for web overrides for backward compatibility while reading previous store
        configurationSyncStore = platform_js_1.isWeb && configurationSyncStore.web ? { ...configurationSyncStore, ...configurationSyncStore.web } : configurationSyncStore;
        if ((0, types_js_1.isString)(configurationSyncStore.url)
            && (0, types_js_1.isObject)(configurationSyncStore.authenticationProviders)
            && Object.keys(configurationSyncStore.authenticationProviders).every(authenticationProviderId => Array.isArray(configurationSyncStore.authenticationProviders[authenticationProviderId].scopes))) {
            const syncStore = configurationSyncStore;
            const canSwitch = !!syncStore.canSwitch;
            const defaultType = syncStore.url === syncStore.insidersUrl ? 'insiders' : 'stable';
            const type = (canSwitch ? this.userDataSyncStoreType : undefined) || defaultType;
            const url = type === 'insiders' ? syncStore.insidersUrl
                : type === 'stable' ? syncStore.stableUrl
                    : syncStore.url;
            return {
                url: uri_js_1.URI.parse(url),
                type,
                defaultType,
                defaultUrl: uri_js_1.URI.parse(syncStore.url),
                stableUrl: uri_js_1.URI.parse(syncStore.stableUrl),
                insidersUrl: uri_js_1.URI.parse(syncStore.insidersUrl),
                canSwitch,
                authenticationProviders: Object.keys(syncStore.authenticationProviders).reduce((result, id) => {
                    result.push({ id, scopes: syncStore.authenticationProviders[id].scopes });
                    return result;
                }, [])
            };
        }
        return undefined;
    }
}
exports.AbstractUserDataSyncStoreManagementService = AbstractUserDataSyncStoreManagementService;
class UserDataSyncStoreManagementService extends AbstractUserDataSyncStoreManagementService {
    constructor(productService, configurationService, storageService) {
        super(productService, configurationService, storageService);
        const previousConfigurationSyncStore = this.storageService.get(SYNC_PREVIOUS_STORE, storage_js_1.StorageScope.APPLICATION);
        if (previousConfigurationSyncStore) {
            this.previousConfigurationSyncStore = JSON.parse(previousConfigurationSyncStore);
        }
        const syncStore = this.productService[CONFIGURATION_SYNC_STORE_KEY];
        if (syncStore) {
            this.storageService.store(SYNC_PREVIOUS_STORE, JSON.stringify(syncStore), storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        }
        else {
            this.storageService.remove(SYNC_PREVIOUS_STORE, storage_js_1.StorageScope.APPLICATION);
        }
    }
    async switch(type) {
        if (type !== this.userDataSyncStoreType) {
            this.userDataSyncStoreType = type;
            this.updateUserDataSyncStore();
        }
    }
    async getPreviousUserDataSyncStore() {
        return this.toUserDataSyncStore(this.previousConfigurationSyncStore);
    }
}
exports.UserDataSyncStoreManagementService = UserDataSyncStoreManagementService;
class UserDataSyncStoreClient extends lifecycle_js_1.Disposable {
    get donotMakeRequestsUntil() { return this._donotMakeRequestsUntil; }
    constructor(userDataSyncStoreUrl, productService, requestService, logService, environmentService, fileService, storageService) {
        super();
        this.requestService = requestService;
        this.logService = logService;
        this.storageService = storageService;
        this._onTokenFailed = this._register(new event_js_1.Emitter());
        this.onTokenFailed = this._onTokenFailed.event;
        this._onTokenSucceed = this._register(new event_js_1.Emitter());
        this.onTokenSucceed = this._onTokenSucceed.event;
        this._donotMakeRequestsUntil = undefined;
        this._onDidChangeDonotMakeRequestsUntil = this._register(new event_js_1.Emitter());
        this.onDidChangeDonotMakeRequestsUntil = this._onDidChangeDonotMakeRequestsUntil.event;
        this.resetDonotMakeRequestsUntilPromise = undefined;
        this.updateUserDataSyncStoreUrl(userDataSyncStoreUrl);
        this.commonHeadersPromise = (0, serviceMachineId_js_1.getServiceMachineId)(environmentService, fileService, storageService)
            .then(uuid => {
            const headers = {
                'X-Client-Name': `${productService.applicationName}${platform_js_1.isWeb ? '-web' : ''}`,
                'X-Client-Version': productService.version,
            };
            if (productService.commit) {
                headers['X-Client-Commit'] = productService.commit;
            }
            return headers;
        });
        /* A requests session that limits requests per sessions */
        this.session = new RequestsSession(REQUEST_SESSION_LIMIT, REQUEST_SESSION_INTERVAL, this.requestService, this.logService);
        this.initDonotMakeRequestsUntil();
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            if (this.resetDonotMakeRequestsUntilPromise) {
                this.resetDonotMakeRequestsUntilPromise.cancel();
                this.resetDonotMakeRequestsUntilPromise = undefined;
            }
        }));
    }
    setAuthToken(token, type) {
        this.authToken = { token, type };
    }
    updateUserDataSyncStoreUrl(userDataSyncStoreUrl) {
        this.userDataSyncStoreUrl = userDataSyncStoreUrl ? (0, resources_js_1.joinPath)(userDataSyncStoreUrl, 'v1') : undefined;
    }
    initDonotMakeRequestsUntil() {
        const donotMakeRequestsUntil = this.storageService.getNumber(DONOT_MAKE_REQUESTS_UNTIL_KEY, storage_js_1.StorageScope.APPLICATION);
        if (donotMakeRequestsUntil && Date.now() < donotMakeRequestsUntil) {
            this.setDonotMakeRequestsUntil(new Date(donotMakeRequestsUntil));
        }
    }
    setDonotMakeRequestsUntil(donotMakeRequestsUntil) {
        if (this._donotMakeRequestsUntil?.getTime() !== donotMakeRequestsUntil?.getTime()) {
            this._donotMakeRequestsUntil = donotMakeRequestsUntil;
            if (this.resetDonotMakeRequestsUntilPromise) {
                this.resetDonotMakeRequestsUntilPromise.cancel();
                this.resetDonotMakeRequestsUntilPromise = undefined;
            }
            if (this._donotMakeRequestsUntil) {
                this.storageService.store(DONOT_MAKE_REQUESTS_UNTIL_KEY, this._donotMakeRequestsUntil.getTime(), storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
                this.resetDonotMakeRequestsUntilPromise = (0, async_js_1.createCancelablePromise)(token => (0, async_js_1.timeout)(this._donotMakeRequestsUntil.getTime() - Date.now(), token).then(() => this.setDonotMakeRequestsUntil(undefined)));
                this.resetDonotMakeRequestsUntilPromise.then(null, e => null /* ignore error */);
            }
            else {
                this.storageService.remove(DONOT_MAKE_REQUESTS_UNTIL_KEY, storage_js_1.StorageScope.APPLICATION);
            }
            this._onDidChangeDonotMakeRequestsUntil.fire();
        }
    }
    // #region Collection
    async getAllCollections(headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'collection').toString();
        headers = { ...headers };
        headers['Content-Type'] = 'application/json';
        const context = await this.request(url, { type: 'GET', headers }, [], cancellation_js_1.CancellationToken.None);
        return (await (0, request_js_1.asJson)(context))?.map(({ id }) => id) || [];
    }
    async createCollection(headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'collection').toString();
        headers = { ...headers };
        headers['Content-Type'] = mime_js_1.Mimes.text;
        const context = await this.request(url, { type: 'POST', headers }, [], cancellation_js_1.CancellationToken.None);
        const collectionId = await (0, request_js_1.asTextOrError)(context);
        if (!collectionId) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Server did not return the collection id', url, userDataSync_js_1.UserDataSyncErrorCode.NoCollection, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
        }
        return collectionId;
    }
    async deleteCollection(collection, headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = collection ? (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'collection', collection).toString() : (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'collection').toString();
        headers = { ...headers };
        await this.request(url, { type: 'DELETE', headers }, [], cancellation_js_1.CancellationToken.None);
    }
    // #endregion
    // #region Resource
    async getAllResourceRefs(resource, collection) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const uri = this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource);
        const headers = {};
        const context = await this.request(uri.toString(), { type: 'GET', headers }, [], cancellation_js_1.CancellationToken.None);
        const result = await (0, request_js_1.asJson)(context) || [];
        return result.map(({ url, created }) => ({ ref: (0, resources_js_1.relativePath)(uri, uri.with({ path: url })), created: created * 1000 /* Server returns in seconds */ }));
    }
    async resolveResourceContent(resource, ref, collection, headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource), ref).toString();
        headers = { ...headers };
        headers['Cache-Control'] = 'no-cache';
        const context = await this.request(url, { type: 'GET', headers }, [], cancellation_js_1.CancellationToken.None);
        const content = await (0, request_js_1.asTextOrError)(context);
        return content;
    }
    async deleteResource(resource, ref, collection) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = ref !== null ? (0, resources_js_1.joinPath)(this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource), ref).toString() : this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource).toString();
        const headers = {};
        await this.request(url, { type: 'DELETE', headers }, [], cancellation_js_1.CancellationToken.None);
    }
    async deleteResources() {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'resource').toString();
        const headers = { 'Content-Type': mime_js_1.Mimes.text };
        await this.request(url, { type: 'DELETE', headers }, [], cancellation_js_1.CancellationToken.None);
    }
    async readResource(resource, oldValue, collection, headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource), 'latest').toString();
        headers = { ...headers };
        // Disable caching as they are cached by synchronisers
        headers['Cache-Control'] = 'no-cache';
        if (oldValue) {
            headers['If-None-Match'] = oldValue.ref;
        }
        const context = await this.request(url, { type: 'GET', headers }, [304], cancellation_js_1.CancellationToken.None);
        let userData = null;
        if (context.res.statusCode === 304) {
            userData = oldValue;
        }
        if (userData === null) {
            const ref = context.res.headers['etag'];
            if (!ref) {
                throw new userDataSync_js_1.UserDataSyncStoreError('Server did not return the ref', url, userDataSync_js_1.UserDataSyncErrorCode.NoRef, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
            }
            const content = await (0, request_js_1.asTextOrError)(context);
            if (!content && context.res.statusCode === 304) {
                throw new userDataSync_js_1.UserDataSyncStoreError('Empty response', url, userDataSync_js_1.UserDataSyncErrorCode.EmptyResponse, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
            }
            userData = { ref, content };
        }
        return userData;
    }
    async writeResource(resource, data, ref, collection, headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = this.getResourceUrl(this.userDataSyncStoreUrl, collection, resource).toString();
        headers = { ...headers };
        headers['Content-Type'] = mime_js_1.Mimes.text;
        if (ref) {
            headers['If-Match'] = ref;
        }
        const context = await this.request(url, { type: 'POST', data, headers }, [], cancellation_js_1.CancellationToken.None);
        const newRef = context.res.headers['etag'];
        if (!newRef) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Server did not return the ref', url, userDataSync_js_1.UserDataSyncErrorCode.NoRef, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
        }
        return newRef;
    }
    // #endregion
    async manifest(oldValue, headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'manifest').toString();
        headers = { ...headers };
        headers['Content-Type'] = 'application/json';
        if (oldValue) {
            headers['If-None-Match'] = oldValue.ref;
        }
        const context = await this.request(url, { type: 'GET', headers }, [304], cancellation_js_1.CancellationToken.None);
        let manifest = null;
        if (context.res.statusCode === 304) {
            manifest = oldValue;
        }
        if (!manifest) {
            const ref = context.res.headers['etag'];
            if (!ref) {
                throw new userDataSync_js_1.UserDataSyncStoreError('Server did not return the ref', url, userDataSync_js_1.UserDataSyncErrorCode.NoRef, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
            }
            const content = await (0, request_js_1.asTextOrError)(context);
            if (!content && context.res.statusCode === 304) {
                throw new userDataSync_js_1.UserDataSyncStoreError('Empty response', url, userDataSync_js_1.UserDataSyncErrorCode.EmptyResponse, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
            }
            if (content) {
                manifest = { ...JSON.parse(content), ref };
            }
        }
        const currentSessionId = this.storageService.get(USER_SESSION_ID_KEY, storage_js_1.StorageScope.APPLICATION);
        if (currentSessionId && manifest && currentSessionId !== manifest.session) {
            // Server session is different from client session so clear cached session.
            this.clearSession();
        }
        if (manifest === null && currentSessionId) {
            // server session is cleared so clear cached session.
            this.clearSession();
        }
        if (manifest) {
            // update session
            this.storageService.store(USER_SESSION_ID_KEY, manifest.session, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        }
        return manifest;
    }
    async clear() {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        await this.deleteCollection();
        await this.deleteResources();
        // clear cached session.
        this.clearSession();
    }
    async getLatestData(headers = {}) {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'download', 'latest').toString();
        headers = { ...headers };
        headers['Content-Type'] = 'application/json';
        const context = await this.request(url, { type: 'GET', headers }, [], cancellation_js_1.CancellationToken.None);
        if (!(0, request_js_1.isSuccess)(context)) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Server returned ' + context.res.statusCode, url, userDataSync_js_1.UserDataSyncErrorCode.EmptyResponse, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
        }
        const serverData = await (0, request_js_1.asJson)(context);
        if (!serverData) {
            return null;
        }
        const result = {};
        if (serverData.resources) {
            result.resources = {};
            for (const resource in serverData.resources) {
                const [resourceData] = serverData.resources[resource];
                result.resources[resource] = {
                    content: resourceData.content,
                    ref: resourceData.ref
                };
            }
        }
        if (serverData.collections) {
            result.collections = {};
            for (const collection in serverData.collections) {
                const resources = {};
                result.collections[collection] = { resources };
                for (const resource in serverData.collections[collection].resources) {
                    const [resourceData] = serverData.collections[collection].resources[resource];
                    resources[resource] = {
                        content: resourceData.content,
                        ref: resourceData.ref
                    };
                }
            }
        }
        return result;
    }
    async getActivityData() {
        if (!this.userDataSyncStoreUrl) {
            throw new Error('No settings sync store url configured.');
        }
        const url = (0, resources_js_1.joinPath)(this.userDataSyncStoreUrl, 'download').toString();
        const headers = {};
        const context = await this.request(url, { type: 'GET', headers }, [], cancellation_js_1.CancellationToken.None);
        if (!(0, request_js_1.isSuccess)(context)) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Server returned ' + context.res.statusCode, url, userDataSync_js_1.UserDataSyncErrorCode.EmptyResponse, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
        }
        if ((0, request_js_1.hasNoContent)(context)) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Empty response', url, userDataSync_js_1.UserDataSyncErrorCode.EmptyResponse, context.res.statusCode, context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID]);
        }
        return context.stream;
    }
    getResourceUrl(userDataSyncStoreUrl, collection, resource) {
        return collection ? (0, resources_js_1.joinPath)(userDataSyncStoreUrl, 'collection', collection, 'resource', resource) : (0, resources_js_1.joinPath)(userDataSyncStoreUrl, 'resource', resource);
    }
    clearSession() {
        this.storageService.remove(USER_SESSION_ID_KEY, storage_js_1.StorageScope.APPLICATION);
        this.storageService.remove(MACHINE_SESSION_ID_KEY, storage_js_1.StorageScope.APPLICATION);
    }
    async request(url, options, successCodes, token) {
        if (!this.authToken) {
            throw new userDataSync_js_1.UserDataSyncStoreError('No Auth Token Available', url, userDataSync_js_1.UserDataSyncErrorCode.Unauthorized, undefined, undefined);
        }
        if (this._donotMakeRequestsUntil && Date.now() < this._donotMakeRequestsUntil.getTime()) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of too many requests (429).`, url, userDataSync_js_1.UserDataSyncErrorCode.TooManyRequestsAndRetryAfter, undefined, undefined);
        }
        this.setDonotMakeRequestsUntil(undefined);
        const commonHeaders = await this.commonHeadersPromise;
        options.headers = {
            ...(options.headers || {}),
            ...commonHeaders,
            'X-Account-Type': this.authToken.type,
            'authorization': `Bearer ${this.authToken.token}`,
        };
        // Add session headers
        this.addSessionHeaders(options.headers);
        this.logService.trace('Sending request to server', { url, type: options.type, headers: { ...options.headers, ...{ authorization: undefined } } });
        let context;
        try {
            context = await this.session.request(url, options, token);
        }
        catch (e) {
            if (!(e instanceof userDataSync_js_1.UserDataSyncStoreError)) {
                let code = userDataSync_js_1.UserDataSyncErrorCode.RequestFailed;
                const errorMessage = (0, errors_js_1.getErrorMessage)(e).toLowerCase();
                // Request timed out
                if (errorMessage.includes('xhr timeout')) {
                    code = userDataSync_js_1.UserDataSyncErrorCode.RequestTimeout;
                }
                // Request protocol not supported
                else if (errorMessage.includes('protocol') && errorMessage.includes('not supported')) {
                    code = userDataSync_js_1.UserDataSyncErrorCode.RequestProtocolNotSupported;
                }
                // Request path not escaped
                else if (errorMessage.includes('request path contains unescaped characters')) {
                    code = userDataSync_js_1.UserDataSyncErrorCode.RequestPathNotEscaped;
                }
                // Request header not an object
                else if (errorMessage.includes('headers must be an object')) {
                    code = userDataSync_js_1.UserDataSyncErrorCode.RequestHeadersNotObject;
                }
                // Request canceled
                else if ((0, errors_js_1.isCancellationError)(e)) {
                    code = userDataSync_js_1.UserDataSyncErrorCode.RequestCanceled;
                }
                e = new userDataSync_js_1.UserDataSyncStoreError(`Connection refused for the request '${url}'.`, url, code, undefined, undefined);
            }
            this.logService.info('Request failed', url);
            throw e;
        }
        const operationId = context.res.headers[userDataSync_js_1.HEADER_OPERATION_ID];
        const requestInfo = { url, status: context.res.statusCode, 'execution-id': options.headers[userDataSync_js_1.HEADER_EXECUTION_ID], 'operation-id': operationId };
        const isSuccess = (0, request_js_1.isSuccess)(context) || (context.res.statusCode && successCodes.includes(context.res.statusCode));
        let failureMessage = '';
        if (isSuccess) {
            this.logService.trace('Request succeeded', requestInfo);
        }
        else {
            failureMessage = await (0, request_js_1.asText)(context) || '';
            this.logService.info('Request failed', requestInfo, failureMessage);
        }
        if (context.res.statusCode === 401 || context.res.statusCode === 403) {
            this.authToken = undefined;
            if (context.res.statusCode === 401) {
                this._onTokenFailed.fire(userDataSync_js_1.UserDataSyncErrorCode.Unauthorized);
                throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of Unauthorized (401).`, url, userDataSync_js_1.UserDataSyncErrorCode.Unauthorized, context.res.statusCode, operationId);
            }
            if (context.res.statusCode === 403) {
                this._onTokenFailed.fire(userDataSync_js_1.UserDataSyncErrorCode.Forbidden);
                throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because the access is forbidden (403).`, url, userDataSync_js_1.UserDataSyncErrorCode.Forbidden, context.res.statusCode, operationId);
            }
        }
        this._onTokenSucceed.fire();
        if (context.res.statusCode === 404) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because the requested resource is not found (404).`, url, userDataSync_js_1.UserDataSyncErrorCode.NotFound, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 405) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because the requested endpoint is not found (405). ${failureMessage}`, url, userDataSync_js_1.UserDataSyncErrorCode.MethodNotFound, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 409) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of Conflict (409). There is new data for this resource. Make the request again with latest data.`, url, userDataSync_js_1.UserDataSyncErrorCode.Conflict, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 410) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because the requested resource is not longer available (410).`, url, userDataSync_js_1.UserDataSyncErrorCode.Gone, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 412) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of Precondition Failed (412). There is new data for this resource. Make the request again with latest data.`, url, userDataSync_js_1.UserDataSyncErrorCode.PreconditionFailed, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 413) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of too large payload (413).`, url, userDataSync_js_1.UserDataSyncErrorCode.TooLarge, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 426) {
            throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed with status Upgrade Required (426). Please upgrade the client and try again.`, url, userDataSync_js_1.UserDataSyncErrorCode.UpgradeRequired, context.res.statusCode, operationId);
        }
        if (context.res.statusCode === 429) {
            const retryAfter = context.res.headers['retry-after'];
            if (retryAfter) {
                this.setDonotMakeRequestsUntil(new Date(Date.now() + (parseInt(retryAfter) * 1000)));
                throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of too many requests (429).`, url, userDataSync_js_1.UserDataSyncErrorCode.TooManyRequestsAndRetryAfter, context.res.statusCode, operationId);
            }
            else {
                throw new userDataSync_js_1.UserDataSyncStoreError(`${options.type} request '${url}' failed because of too many requests (429).`, url, userDataSync_js_1.UserDataSyncErrorCode.TooManyRequests, context.res.statusCode, operationId);
            }
        }
        if (!isSuccess) {
            throw new userDataSync_js_1.UserDataSyncStoreError('Server returned ' + context.res.statusCode, url, userDataSync_js_1.UserDataSyncErrorCode.Unknown, context.res.statusCode, operationId);
        }
        return context;
    }
    addSessionHeaders(headers) {
        let machineSessionId = this.storageService.get(MACHINE_SESSION_ID_KEY, storage_js_1.StorageScope.APPLICATION);
        if (machineSessionId === undefined) {
            machineSessionId = (0, uuid_js_1.generateUuid)();
            this.storageService.store(MACHINE_SESSION_ID_KEY, machineSessionId, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
        }
        headers['X-Machine-Session-Id'] = machineSessionId;
        const userSessionId = this.storageService.get(USER_SESSION_ID_KEY, storage_js_1.StorageScope.APPLICATION);
        if (userSessionId !== undefined) {
            headers['X-User-Session-Id'] = userSessionId;
        }
    }
}
exports.UserDataSyncStoreClient = UserDataSyncStoreClient;
class UserDataSyncStoreService extends UserDataSyncStoreClient {
    constructor(userDataSyncStoreManagementService, productService, requestService, logService, environmentService, fileService, storageService) {
        super(userDataSyncStoreManagementService.userDataSyncStore?.url, productService, requestService, logService, environmentService, fileService, storageService);
        this._register(userDataSyncStoreManagementService.onDidChangeUserDataSyncStore(() => this.updateUserDataSyncStoreUrl(userDataSyncStoreManagementService.userDataSyncStore?.url)));
    }
}
exports.UserDataSyncStoreService = UserDataSyncStoreService;
class RequestsSession {
    constructor(limit, interval, /* in ms */ requestService, logService) {
        this.limit = limit;
        this.interval = interval;
        this.requestService = requestService;
        this.logService = logService;
        this.requests = [];
        this.startTime = undefined;
    }
    request(url, options, token) {
        if (this.isExpired()) {
            this.reset();
        }
        options.url = url;
        if (this.requests.length >= this.limit) {
            this.logService.info('Too many requests', ...this.requests);
            throw new userDataSync_js_1.UserDataSyncStoreError(`Too many requests. Only ${this.limit} requests allowed in ${this.interval / (1000 * 60)} minutes.`, url, userDataSync_js_1.UserDataSyncErrorCode.LocalTooManyRequests, undefined, undefined);
        }
        this.startTime = this.startTime || new Date();
        this.requests.push(url);
        return this.requestService.request(options, token);
    }
    isExpired() {
        return this.startTime !== undefined && new Date().getTime() - this.startTime.getTime() > this.interval;
    }
    reset() {
        this.requests = [];
        this.startTime = undefined;
    }
}
exports.RequestsSession = RequestsSession;
