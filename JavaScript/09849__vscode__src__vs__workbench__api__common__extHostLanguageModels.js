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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtHostLanguageModels = exports.IExtHostLanguageModels = void 0;
const async_js_1 = require("../../../base/common/async.js");
const buffer_js_1 = require("../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../base/common/cancellation.js");
const errors_js_1 = require("../../../base/common/errors.js");
const event_js_1 = require("../../../base/common/event.js");
const iterator_js_1 = require("../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const uri_js_1 = require("../../../base/common/uri.js");
const nls_js_1 = require("../../../nls.js");
const extensions_js_1 = require("../../../platform/extensions/common/extensions.js");
const instantiation_js_1 = require("../../../platform/instantiation/common/instantiation.js");
const progress_js_1 = require("../../../platform/progress/common/progress.js");
const modelPickerWidget_js_1 = require("../../contrib/chat/common/widget/input/modelPickerWidget.js");
const authentication_js_1 = require("../../services/authentication/common/authentication.js");
const extensions_js_2 = require("../../services/extensions/common/extensions.js");
const proxyIdentifier_js_1 = require("../../services/extensions/common/proxyIdentifier.js");
const extHost_protocol_js_1 = require("./extHost.protocol.js");
const typeConvert = __importStar(require("./extHostTypeConverters.js"));
const extHostTypes = __importStar(require("./extHostTypes.js"));
exports.IExtHostLanguageModels = (0, instantiation_js_1.createDecorator)('IExtHostLanguageModels');
class LanguageModelResponse {
    constructor() {
        this._defaultStream = new async_js_1.AsyncIterableSource();
        this._isDone = false;
        const that = this;
        const [stream1, stream2] = async_js_1.AsyncIterableProducer.tee(that._defaultStream.asyncIterable);
        this.apiObject = {
            // result: promise,
            get stream() {
                return stream1;
            },
            get text() {
                return stream2.map(part => {
                    if (part instanceof extHostTypes.LanguageModelTextPart) {
                        return part.value;
                    }
                    else {
                        return undefined;
                    }
                }).coalesce();
            },
        };
    }
    handleResponsePart(parts) {
        if (this._isDone) {
            return;
        }
        const lmResponseParts = [];
        for (const part of iterator_js_1.Iterable.wrap(parts)) {
            let out;
            if (part.type === 'text') {
                out = new extHostTypes.LanguageModelTextPart(part.value, part.audience);
            }
            else if (part.type === 'thinking') {
                out = new extHostTypes.LanguageModelThinkingPart(part.value, part.id, part.metadata);
            }
            else if (part.type === 'data') {
                out = new extHostTypes.LanguageModelDataPart(part.data.buffer, part.mimeType, part.audience);
            }
            else {
                out = new extHostTypes.LanguageModelToolCallPart(part.toolCallId, part.name, part.parameters);
            }
            lmResponseParts.push(out);
        }
        this._defaultStream.emitMany(lmResponseParts);
    }
    reject(err) {
        this._isDone = true;
        this._defaultStream.reject(err);
    }
    resolve() {
        this._isDone = true;
        this._defaultStream.resolve();
    }
}
class ExtHostLanguageModels {
    constructor(extHostRpc, _logService, _extHostAuthentication) {
        this._logService = _logService;
        this._extHostAuthentication = _extHostAuthentication;
        this._onDidChangeModelAccess = new event_js_1.Emitter();
        this._onDidChangeProviders = new event_js_1.Emitter();
        this.onDidChangeProviders = this._onDidChangeProviders.event;
        this._onDidChangeModelProxyAvailability = new event_js_1.Emitter();
        this.onDidChangeModelProxyAvailability = this._onDidChangeModelProxyAvailability.event;
        this._languageModelProviders = new Map();
        // TODO @lramos15 - Remove the need for both info and metadata as it's a lot of redundancy. Should just need one
        this._localModels = new Map();
        this._modelAccessList = new extensions_js_1.ExtensionIdentifierMap();
        this._pendingRequest = new Map();
        this._ignoredFileProviders = new Map();
        this._languageAccessInformationExtensions = new Set();
        this._proxy = extHostRpc.getProxy(extHost_protocol_js_1.MainContext.MainThreadLanguageModels);
    }
    dispose() {
        this._onDidChangeModelAccess.dispose();
        this._onDidChangeProviders.dispose();
        this._onDidChangeModelProxyAvailability.dispose();
    }
    registerLanguageModelChatProvider(extension, vendor, provider) {
        this._languageModelProviders.set(vendor, { extension: extension, provider });
        this._proxy.$registerLanguageModelProvider(vendor);
        let providerChangeEventDisposable;
        if (provider.onDidChangeLanguageModelChatInformation) {
            providerChangeEventDisposable = provider.onDidChangeLanguageModelChatInformation(() => {
                this._proxy.$onLMProviderChange(vendor);
            });
        }
        return (0, lifecycle_js_1.toDisposable)(() => {
            this._languageModelProviders.delete(vendor);
            this._clearModelCache(vendor);
            providerChangeEventDisposable?.dispose();
            this._proxy.$unregisterProvider(vendor);
        });
    }
    // Helper function to clear the local cache for a specific vendor. There's no lookup, so this involves iterating over all models.
    _clearModelCache(vendor) {
        this._localModels.forEach((value, key) => {
            if (value.metadata.vendor === vendor) {
                this._localModels.delete(key);
            }
        });
    }
    async $provideLanguageModelChatInfo(vendor, options, token) {
        const data = this._languageModelProviders.get(vendor);
        if (!data) {
            return [];
        }
        const modelInformation = await data.provider.provideLanguageModelChatInformation(options, token) ?? [];
        const modelMetadataAndIdentifier = modelInformation.map((m) => {
            let auth;
            if (m.requiresAuthorization && (0, extensions_js_2.isProposedApiEnabled)(data.extension, 'chatProvider')) {
                auth = {
                    providerLabel: data.extension.displayName || data.extension.name,
                    accountLabel: typeof m.requiresAuthorization === 'object' ? m.requiresAuthorization.label : undefined
                };
            }
            if (m.capabilities.editTools) {
                (0, extensions_js_2.checkProposedApiEnabled)(data.extension, 'chatProvider');
            }
            return {
                metadata: {
                    extension: data.extension.identifier,
                    id: m.id,
                    vendor,
                    name: m.name ?? '',
                    family: m.family ?? '',
                    detail: m.detail,
                    tooltip: m.tooltip,
                    version: m.version,
                    maxInputTokens: m.maxInputTokens,
                    maxOutputTokens: m.maxOutputTokens,
                    auth,
                    isDefault: m.isDefault,
                    isUserSelectable: m.isUserSelectable,
                    statusIcon: m.statusIcon,
                    modelPickerCategory: m.category ?? modelPickerWidget_js_1.DEFAULT_MODEL_PICKER_CATEGORY,
                    capabilities: m.capabilities ? {
                        vision: m.capabilities.imageInput,
                        editTools: m.capabilities.editTools,
                        toolCalling: !!m.capabilities.toolCalling,
                        agentMode: !!m.capabilities.toolCalling
                    } : undefined,
                },
                identifier: `${vendor}/${m.id}`,
            };
        });
        this._clearModelCache(vendor);
        for (let i = 0; i < modelMetadataAndIdentifier.length; i++) {
            this._localModels.set(modelMetadataAndIdentifier[i].identifier, {
                metadata: modelMetadataAndIdentifier[i].metadata,
                info: modelInformation[i]
            });
        }
        return modelMetadataAndIdentifier;
    }
    async $startChatRequest(modelId, requestId, from, messages, options, token) {
        const knownModel = this._localModels.get(modelId);
        if (!knownModel) {
            throw new Error('Model not found');
        }
        const data = this._languageModelProviders.get(knownModel.metadata.vendor);
        if (!data) {
            throw new Error(`Language model provider for '${knownModel.metadata.id}' not found.`);
        }
        const queue = [];
        const sendNow = () => {
            if (queue.length > 0) {
                this._proxy.$reportResponsePart(requestId, new proxyIdentifier_js_1.SerializableObjectWithBuffers(queue));
                queue.length = 0;
            }
        };
        const queueScheduler = new async_js_1.RunOnceScheduler(sendNow, 30);
        const sendSoon = (part) => {
            const newLen = queue.push(part);
            // flush/send if things pile up more than expected
            if (newLen > 30) {
                sendNow();
                queueScheduler.cancel();
            }
            else {
                queueScheduler.schedule();
            }
        };
        const progress = new progress_js_1.Progress(async (fragment) => {
            if (token.isCancellationRequested) {
                this._logService.warn(`[CHAT](${data.extension.identifier.value}) CANNOT send progress because the REQUEST IS CANCELLED`);
                return;
            }
            let part;
            if (fragment instanceof extHostTypes.LanguageModelToolCallPart) {
                part = { type: 'tool_use', name: fragment.name, parameters: fragment.input, toolCallId: fragment.callId };
            }
            else if (fragment instanceof extHostTypes.LanguageModelTextPart) {
                part = { type: 'text', value: fragment.value, audience: fragment.audience };
            }
            else if (fragment instanceof extHostTypes.LanguageModelDataPart) {
                part = { type: 'data', mimeType: fragment.mimeType, data: buffer_js_1.VSBuffer.wrap(fragment.data), audience: fragment.audience };
            }
            else if (fragment instanceof extHostTypes.LanguageModelThinkingPart) {
                part = { type: 'thinking', value: fragment.value, id: fragment.id, metadata: fragment.metadata };
            }
            if (!part) {
                this._logService.warn(`[CHAT](${data.extension.identifier.value}) UNKNOWN part ${JSON.stringify(fragment)}`);
                return;
            }
            sendSoon(part);
        });
        let value;
        try {
            value = data.provider.provideLanguageModelChatResponse(knownModel.info, messages.value.map(typeConvert.LanguageModelChatMessage2.to), { ...options, modelOptions: options.modelOptions ?? {}, requestInitiator: extensions_js_1.ExtensionIdentifier.toKey(from), toolMode: options.toolMode ?? extHostTypes.LanguageModelChatToolMode.Auto }, progress, token);
        }
        catch (err) {
            // synchronously failed
            throw err;
        }
        Promise.resolve(value).then(() => {
            sendNow();
            this._proxy.$reportResponseDone(requestId, undefined);
        }, err => {
            sendNow();
            this._proxy.$reportResponseDone(requestId, (0, errors_js_1.transformErrorForSerialization)(err));
        });
    }
    //#region --- token counting
    $provideTokenLength(modelId, value, token) {
        const knownModel = this._localModels.get(modelId);
        if (!knownModel) {
            return Promise.resolve(0);
        }
        const data = this._languageModelProviders.get(knownModel.metadata.vendor);
        if (!data) {
            return Promise.resolve(0);
        }
        return Promise.resolve(data.provider.provideTokenCount(knownModel.info, value, token));
    }
    //#region --- making request
    async getDefaultLanguageModel(extension, forceResolveModels) {
        let defaultModelId;
        if (forceResolveModels) {
            await this.selectLanguageModels(extension, {});
        }
        for (const [modelIdentifier, modelData] of this._localModels) {
            if (modelData.metadata.isDefault) {
                defaultModelId = modelIdentifier;
                break;
            }
        }
        if (!defaultModelId && !forceResolveModels) {
            // Maybe the default wasn't cached so we will try again with resolving the models too
            return this.getDefaultLanguageModel(extension, true);
        }
        return this.getLanguageModelByIdentifier(extension, defaultModelId);
    }
    async getLanguageModelByIdentifier(extension, modelId) {
        if (!modelId) {
            return undefined;
        }
        const model = this._localModels.get(modelId);
        if (!model) {
            // model gone? is this an error on us? Try to resolve model again
            return (await this.selectLanguageModels(extension, { id: modelId }))[0];
        }
        // make sure auth information is correct
        if (this._isUsingAuth(extension.identifier, model.metadata)) {
            await this._fakeAuthPopulate(model.metadata);
        }
        let apiObject;
        if (!apiObject) {
            const that = this;
            apiObject = {
                id: model.info.id,
                vendor: model.metadata.vendor,
                family: model.info.family,
                version: model.info.version,
                name: model.info.name,
                capabilities: {
                    supportsImageToText: model.metadata.capabilities?.vision ?? false,
                    supportsToolCalling: !!model.metadata.capabilities?.toolCalling,
                    editToolsHint: model.metadata.capabilities?.editTools,
                },
                maxInputTokens: model.metadata.maxInputTokens,
                countTokens(text, token) {
                    if (!that._localModels.has(modelId)) {
                        throw extHostTypes.LanguageModelError.NotFound(modelId);
                    }
                    return that._computeTokenLength(modelId, text, token ?? cancellation_js_1.CancellationToken.None);
                },
                sendRequest(messages, options, token) {
                    if (!that._localModels.has(modelId)) {
                        throw extHostTypes.LanguageModelError.NotFound(modelId);
                    }
                    return that._sendChatRequest(extension, modelId, messages, options ?? {}, token ?? cancellation_js_1.CancellationToken.None);
                }
            };
            Object.freeze(apiObject);
        }
        return apiObject;
    }
    async selectLanguageModels(extension, selector) {
        // this triggers extension activation
        const models = await this._proxy.$selectChatModels({ ...selector, extension: extension.identifier });
        const result = [];
        const modelPromises = models.map(identifier => this.getLanguageModelByIdentifier(extension, identifier));
        const modelResults = await Promise.all(modelPromises);
        for (const model of modelResults) {
            if (model) {
                result.push(model);
            }
        }
        return result;
    }
    async _sendChatRequest(extension, languageModelId, messages, options, token) {
        const internalMessages = this._convertMessages(extension, messages);
        const from = extension.identifier;
        const metadata = this._localModels.get(languageModelId)?.metadata;
        if (!metadata || !this._localModels.has(languageModelId)) {
            throw extHostTypes.LanguageModelError.NotFound(`Language model '${languageModelId}' is unknown.`);
        }
        if (this._isUsingAuth(from, metadata)) {
            const success = await this._getAuthAccess(extension, { identifier: metadata.extension, displayName: metadata.auth.providerLabel }, options.justification, false);
            if (!success || !this._modelAccessList.get(from)?.has(metadata.extension)) {
                throw extHostTypes.LanguageModelError.NoPermissions(`Language model '${languageModelId}' cannot be used by '${from.value}'.`);
            }
        }
        const requestId = (Math.random() * 1e6) | 0;
        const res = new LanguageModelResponse();
        this._pendingRequest.set(requestId, { languageModelId, res });
        try {
            await this._proxy.$tryStartChatRequest(from, languageModelId, requestId, new proxyIdentifier_js_1.SerializableObjectWithBuffers(internalMessages), options, token);
        }
        catch (error) {
            // error'ing here means that the request could NOT be started/made, e.g. wrong model, no access, etc, but
            // later the response can fail as well. Those failures are communicated via the stream-object
            this._pendingRequest.delete(requestId);
            throw extHostTypes.LanguageModelError.tryDeserialize(error) ?? error;
        }
        return res.apiObject;
    }
    _convertMessages(extension, messages) {
        const internalMessages = [];
        for (const message of messages) {
            if (message.role === extHostTypes.LanguageModelChatMessageRole.System) {
                (0, extensions_js_2.checkProposedApiEnabled)(extension, 'languageModelSystem');
            }
            internalMessages.push(typeConvert.LanguageModelChatMessage2.from(message));
        }
        return internalMessages;
    }
    async $acceptResponsePart(requestId, chunk) {
        const data = this._pendingRequest.get(requestId);
        if (data) {
            data.res.handleResponsePart(chunk.value);
        }
    }
    async $acceptResponseDone(requestId, error) {
        const data = this._pendingRequest.get(requestId);
        if (!data) {
            return;
        }
        this._pendingRequest.delete(requestId);
        if (error) {
            // we error the stream because that's the only way to signal
            // that the request has failed
            data.res.reject(extHostTypes.LanguageModelError.tryDeserialize(error) ?? (0, errors_js_1.transformErrorFromSerialization)(error));
        }
        else {
            data.res.resolve();
        }
    }
    // BIG HACK: Using AuthenticationProviders to check access to Language Models
    async _getAuthAccess(from, to, justification, silent) {
        // This needs to be done in both MainThread & ExtHost ChatProvider
        const providerId = authentication_js_1.INTERNAL_AUTH_PROVIDER_PREFIX + to.identifier.value;
        const session = await this._extHostAuthentication.getSession(from, providerId, [], { silent: true });
        if (session) {
            this.$updateModelAccesslist([{ from: from.identifier, to: to.identifier, enabled: true }]);
            return true;
        }
        if (silent) {
            return false;
        }
        try {
            const detail = justification
                ? (0, nls_js_1.localize)('chatAccessWithJustification', "Justification: {1}", to.displayName, justification)
                : undefined;
            await this._extHostAuthentication.getSession(from, providerId, [], { forceNewSession: { detail } });
            this.$updateModelAccesslist([{ from: from.identifier, to: to.identifier, enabled: true }]);
            return true;
        }
        catch (err) {
            // ignore
            return false;
        }
    }
    _isUsingAuth(from, toMetadata) {
        // If the 'to' extension uses an auth check
        return !!toMetadata.auth
            // And we're asking from a different extension
            && !extensions_js_1.ExtensionIdentifier.equals(toMetadata.extension, from);
    }
    async _fakeAuthPopulate(metadata) {
        if (!metadata.auth) {
            return;
        }
        for (const from of this._languageAccessInformationExtensions) {
            try {
                await this._getAuthAccess(from, { identifier: metadata.extension, displayName: '' }, undefined, true);
            }
            catch (err) {
                this._logService.error('Fake Auth request failed');
                this._logService.error(err);
            }
        }
    }
    async _computeTokenLength(modelId, value, token) {
        const data = this._localModels.get(modelId);
        if (!data) {
            throw extHostTypes.LanguageModelError.NotFound(`Language model '${modelId}' is unknown.`);
        }
        return this._languageModelProviders.get(data.metadata.vendor)?.provider.provideTokenCount(data.info, value, token) ?? 0;
        // return this._proxy.$countTokens(languageModelId, (typeof value === 'string' ? value : typeConvert.LanguageModelChatMessage2.from(value)), token);
    }
    $updateModelAccesslist(data) {
        const updated = new Array();
        for (const { from, to, enabled } of data) {
            const set = this._modelAccessList.get(from) ?? new extensions_js_1.ExtensionIdentifierSet();
            const oldValue = set.has(to);
            if (oldValue !== enabled) {
                if (enabled) {
                    set.add(to);
                }
                else {
                    set.delete(to);
                }
                this._modelAccessList.set(from, set);
                const newItem = { from, to };
                updated.push(newItem);
                this._onDidChangeModelAccess.fire(newItem);
            }
        }
    }
    createLanguageModelAccessInformation(from) {
        this._languageAccessInformationExtensions.add(from);
        // const that = this;
        const _onDidChangeAccess = event_js_1.Event.signal(event_js_1.Event.filter(this._onDidChangeModelAccess.event, e => extensions_js_1.ExtensionIdentifier.equals(e.from, from.identifier)));
        const _onDidAddRemove = event_js_1.Event.signal(this._onDidChangeProviders.event);
        return {
            get onDidChange() {
                return event_js_1.Event.any(_onDidChangeAccess, _onDidAddRemove);
            },
            canSendRequest(chat) {
                return true;
                // TODO @lramos15 - Fix
                // let metadata: ILanguageModelChatMetadata | undefined;
                // out: for (const [_, value] of that._allLanguageModelData) {
                // 	for (const candidate of value.apiObjects.values()) {
                // 		if (candidate === chat) {
                // 			metadata = value.metadata;
                // 			break out;
                // 		}
                // 	}
                // }
                // if (!metadata) {
                // 	return undefined;
                // }
                // if (!that._isUsingAuth(from.identifier, metadata)) {
                // 	return true;
                // }
                // const list = that._modelAccessList.get(from.identifier);
                // if (!list) {
                // 	return undefined;
                // }
                // return list.has(metadata.extension);
            }
        };
    }
    fileIsIgnored(extension, uri, token = cancellation_js_1.CancellationToken.None) {
        (0, extensions_js_2.checkProposedApiEnabled)(extension, 'chatParticipantAdditions');
        return this._proxy.$fileIsIgnored(uri, token);
    }
    get isModelProxyAvailable() {
        return !!this._languageModelProxyProvider;
    }
    async getModelProxy(extension) {
        (0, extensions_js_2.checkProposedApiEnabled)(extension, 'languageModelProxy');
        if (!this._languageModelProxyProvider) {
            this._logService.trace('[LanguageModelProxy] No LanguageModelProxyProvider registered');
            throw new Error('No language model proxy provider is registered.');
        }
        const requestingExtensionId = extensions_js_1.ExtensionIdentifier.toKey(extension.identifier);
        try {
            const result = await Promise.resolve(this._languageModelProxyProvider.provideModelProxy(requestingExtensionId, cancellation_js_1.CancellationToken.None));
            if (!result) {
                this._logService.warn(`[LanguageModelProxy] Provider returned no proxy for ${requestingExtensionId}`);
                throw new Error('Language model proxy is not available.');
            }
            return result;
        }
        catch (err) {
            this._logService.error(`[LanguageModelProxy] Provider failed to return proxy for ${requestingExtensionId}`, err);
            throw err;
        }
    }
    async $isFileIgnored(handle, uri, token) {
        const provider = this._ignoredFileProviders.get(handle);
        if (!provider) {
            throw new Error('Unknown LanguageModelIgnoredFileProvider');
        }
        return (await provider.provideFileIgnored(uri_js_1.URI.revive(uri), token)) ?? false;
    }
    registerIgnoredFileProvider(extension, provider) {
        (0, extensions_js_2.checkProposedApiEnabled)(extension, 'chatParticipantPrivate');
        const handle = ExtHostLanguageModels._idPool++;
        this._proxy.$registerFileIgnoreProvider(handle);
        this._ignoredFileProviders.set(handle, provider);
        return (0, lifecycle_js_1.toDisposable)(() => {
            this._proxy.$unregisterFileIgnoreProvider(handle);
            this._ignoredFileProviders.delete(handle);
        });
    }
    registerLanguageModelProxyProvider(extension, provider) {
        (0, extensions_js_2.checkProposedApiEnabled)(extension, 'chatParticipantPrivate');
        this._languageModelProxyProvider = provider;
        this._onDidChangeModelProxyAvailability.fire();
        return (0, lifecycle_js_1.toDisposable)(() => {
            if (this._languageModelProxyProvider === provider) {
                this._languageModelProxyProvider = undefined;
                this._onDidChangeModelProxyAvailability.fire();
            }
        });
    }
}
exports.ExtHostLanguageModels = ExtHostLanguageModels;
ExtHostLanguageModels._idPool = 1;
