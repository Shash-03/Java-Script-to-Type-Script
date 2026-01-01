"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainThreadLanguageModels = void 0;
const async_js_1 = require("../../../base/common/async.js");
const buffer_js_1 = require("../../../base/common/buffer.js");
const errorMessage_js_1 = require("../../../base/common/errorMessage.js");
const errors_js_1 = require("../../../base/common/errors.js");
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../base/common/uri.js");
const nls_js_1 = require("../../../nls.js");
const chatImageUtils_js_1 = require("../../contrib/chat/browser/chatImageUtils.js");
const authentication_js_1 = require("../../services/authentication/common/authentication.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const proxyIdentifier_js_1 = require("../../services/extensions/common/proxyIdentifier.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
const extHostTypes_js_1 = require("../common/extHostTypes.js");
let MainThreadLanguageModels = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadLanguageModels)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var MainThreadLanguageModels = _classThis = class {
        constructor(extHostContext, _chatProviderService, _logService, _authenticationService, _authenticationAccessService, _extensionService, _ignoredFilesService) {
            this._chatProviderService = _chatProviderService;
            this._logService = _logService;
            this._authenticationService = _authenticationService;
            this._authenticationAccessService = _authenticationAccessService;
            this._extensionService = _extensionService;
            this._ignoredFilesService = _ignoredFilesService;
            this._store = new lifecycle_js_1.DisposableStore();
            this._providerRegistrations = new lifecycle_js_1.DisposableMap();
            this._lmProviderChange = new event_js_1.Emitter();
            this._pendingProgress = new Map();
            this._ignoredFileProviderRegistrations = new lifecycle_js_1.DisposableMap();
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostChatProvider);
        }
        dispose() {
            this._lmProviderChange.dispose();
            this._providerRegistrations.dispose();
            this._ignoredFileProviderRegistrations.dispose();
            this._store.dispose();
        }
        $registerLanguageModelProvider(vendor) {
            const disposables = new lifecycle_js_1.DisposableStore();
            try {
                disposables.add(this._chatProviderService.registerLanguageModelProvider(vendor, {
                    onDidChange: event_js_1.Event.filter(this._lmProviderChange.event, e => e.vendor === vendor, disposables),
                    provideLanguageModelChatInfo: async (options, token) => {
                        const modelsAndIdentifiers = await this._proxy.$provideLanguageModelChatInfo(vendor, options, token);
                        modelsAndIdentifiers.forEach(m => {
                            if (m.metadata.auth) {
                                disposables.add(this._registerAuthenticationProvider(m.metadata.extension, m.metadata.auth));
                            }
                        });
                        return modelsAndIdentifiers;
                    },
                    sendChatRequest: async (modelId, messages, from, options, token) => {
                        const requestId = (Math.random() * 1e6) | 0;
                        const defer = new async_js_1.DeferredPromise();
                        const stream = new async_js_1.AsyncIterableSource();
                        try {
                            this._pendingProgress.set(requestId, { defer, stream });
                            await Promise.all(messages.flatMap(msg => msg.content)
                                .filter(part => part.type === 'image_url')
                                .map(async (part) => {
                                part.value.data = buffer_js_1.VSBuffer.wrap(await (0, chatImageUtils_js_1.resizeImage)(part.value.data.buffer));
                            }));
                            await this._proxy.$startChatRequest(modelId, requestId, from, new proxyIdentifier_js_1.SerializableObjectWithBuffers(messages), options, token);
                        }
                        catch (err) {
                            this._pendingProgress.delete(requestId);
                            throw err;
                        }
                        return {
                            result: defer.p,
                            stream: stream.asyncIterable
                        };
                    },
                    provideTokenCount: (modelId, str, token) => {
                        return this._proxy.$provideTokenLength(modelId, str, token);
                    },
                }));
                this._providerRegistrations.set(vendor, disposables);
            }
            catch (err) {
                disposables.dispose();
                throw err;
            }
        }
        $onLMProviderChange(vendor) {
            this._lmProviderChange.fire({ vendor });
        }
        async $reportResponsePart(requestId, chunk) {
            const data = this._pendingProgress.get(requestId);
            this._logService.trace('[LM] report response PART', Boolean(data), requestId, chunk);
            if (data) {
                data.stream.emitOne(chunk.value);
            }
        }
        async $reportResponseDone(requestId, err) {
            const data = this._pendingProgress.get(requestId);
            this._logService.trace('[LM] report response DONE', Boolean(data), requestId, err);
            if (data) {
                this._pendingProgress.delete(requestId);
                if (err) {
                    const error = extHostTypes_js_1.LanguageModelError.tryDeserialize(err) ?? (0, errors_js_1.transformErrorFromSerialization)(err);
                    data.stream.reject(error);
                    data.defer.error(error);
                }
                else {
                    data.stream.resolve();
                    data.defer.complete(undefined);
                }
            }
        }
        $unregisterProvider(vendor) {
            this._providerRegistrations.deleteAndDispose(vendor);
        }
        $selectChatModels(selector) {
            return this._chatProviderService.selectLanguageModels(selector);
        }
        async $tryStartChatRequest(extension, modelIdentifier, requestId, messages, options, token) {
            this._logService.trace('[CHAT] request STARTED', extension.value, requestId);
            let response;
            try {
                response = await this._chatProviderService.sendChatRequest(modelIdentifier, extension, messages.value, options, token);
            }
            catch (err) {
                this._logService.error('[CHAT] request FAILED', extension.value, requestId, err);
                throw err;
            }
            // !!! IMPORTANT !!!
            // This method must return before the response is done (has streamed all parts)
            // and because of that we consume the stream without awaiting
            // !!! IMPORTANT !!!
            const streaming = (async () => {
                try {
                    for await (const part of response.stream) {
                        this._logService.trace('[CHAT] request PART', extension.value, requestId, part);
                        await this._proxy.$acceptResponsePart(requestId, new proxyIdentifier_js_1.SerializableObjectWithBuffers(part));
                    }
                    this._logService.trace('[CHAT] request DONE', extension.value, requestId);
                }
                catch (err) {
                    this._logService.error('[CHAT] extension request ERRORED in STREAM', (0, errorMessage_js_1.toErrorMessage)(err, true), extension.value, requestId);
                    this._proxy.$acceptResponseDone(requestId, (0, errors_js_1.transformErrorForSerialization)(err));
                }
            })();
            // When the response is done (signaled via its result) we tell the EH
            Promise.allSettled([response.result, streaming]).then(() => {
                this._logService.debug('[CHAT] extension request DONE', extension.value, requestId);
                this._proxy.$acceptResponseDone(requestId, undefined);
            }, err => {
                this._logService.error('[CHAT] extension request ERRORED', (0, errorMessage_js_1.toErrorMessage)(err, true), extension.value, requestId);
                this._proxy.$acceptResponseDone(requestId, (0, errors_js_1.transformErrorForSerialization)(err));
            });
        }
        $countTokens(modelId, value, token) {
            return this._chatProviderService.computeTokenLength(modelId, value, token);
        }
        _registerAuthenticationProvider(extension, auth) {
            // This needs to be done in both MainThread & ExtHost ChatProvider
            const authProviderId = authentication_js_1.INTERNAL_AUTH_PROVIDER_PREFIX + extension.value;
            // Only register one auth provider per extension
            if (this._authenticationService.getProviderIds().includes(authProviderId)) {
                return lifecycle_js_1.Disposable.None;
            }
            const accountLabel = auth.accountLabel ?? (0, nls_js_1.localize)('languageModelsAccountId', 'Language Models');
            const disposables = new lifecycle_js_1.DisposableStore();
            this._authenticationService.registerAuthenticationProvider(authProviderId, new LanguageModelAccessAuthProvider(authProviderId, auth.providerLabel, accountLabel));
            disposables.add((0, lifecycle_js_1.toDisposable)(() => {
                this._authenticationService.unregisterAuthenticationProvider(authProviderId);
            }));
            disposables.add(this._authenticationAccessService.onDidChangeExtensionSessionAccess(async (e) => {
                const allowedExtensions = this._authenticationAccessService.readAllowedExtensions(authProviderId, accountLabel);
                const accessList = [];
                for (const allowedExtension of allowedExtensions) {
                    const from = await this._extensionService.getExtension(allowedExtension.id);
                    if (from) {
                        accessList.push({
                            from: from.identifier,
                            to: extension,
                            enabled: allowedExtension.allowed ?? true
                        });
                    }
                }
                this._proxy.$updateModelAccesslist(accessList);
            }));
            return disposables;
        }
        $fileIsIgnored(uri, token) {
            return this._ignoredFilesService.fileIsIgnored(uri_js_1.URI.revive(uri), token);
        }
        $registerFileIgnoreProvider(handle) {
            this._ignoredFileProviderRegistrations.set(handle, this._ignoredFilesService.registerIgnoredFileProvider({
                isFileIgnored: async (uri, token) => this._proxy.$isFileIgnored(handle, uri, token)
            }));
        }
        $unregisterFileIgnoreProvider(handle) {
            this._ignoredFileProviderRegistrations.deleteAndDispose(handle);
        }
    };
    __setFunctionName(_classThis, "MainThreadLanguageModels");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadLanguageModels = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadLanguageModels = _classThis;
})();
exports.MainThreadLanguageModels = MainThreadLanguageModels;
// The fake AuthenticationProvider that will be used to gate access to the Language Model. There will be one per provider.
class LanguageModelAccessAuthProvider {
    constructor(id, label, _accountLabel) {
        this.id = id;
        this.label = label;
        this._accountLabel = _accountLabel;
        this.supportsMultipleAccounts = false;
        // Important for updating the UI
        this._onDidChangeSessions = new event_js_1.Emitter();
        this.onDidChangeSessions = this._onDidChangeSessions.event;
    }
    async getSessions(scopes) {
        // If there are no scopes and no session that means no extension has requested a session yet
        // and the user is simply opening the Account menu. In that case, we should not return any "sessions".
        if (scopes === undefined && !this._session) {
            return [];
        }
        if (this._session) {
            return [this._session];
        }
        return [await this.createSession(scopes || [])];
    }
    async createSession(scopes) {
        this._session = this._createFakeSession(scopes);
        this._onDidChangeSessions.fire({ added: [this._session], changed: [], removed: [] });
        return this._session;
    }
    removeSession(sessionId) {
        if (this._session) {
            this._onDidChangeSessions.fire({ added: [], changed: [], removed: [this._session] });
            this._session = undefined;
        }
        return Promise.resolve();
    }
    confirmation(extensionName, _recreatingSession) {
        return (0, nls_js_1.localize)('confirmLanguageModelAccess', "The extension '{0}' wants to access the language models provided by {1}.", extensionName, this.label);
    }
    _createFakeSession(scopes) {
        return {
            id: 'fake-session',
            account: {
                id: this.id,
                label: this._accountLabel,
            },
            accessToken: 'fake-access-token',
            scopes,
        };
    }
}
