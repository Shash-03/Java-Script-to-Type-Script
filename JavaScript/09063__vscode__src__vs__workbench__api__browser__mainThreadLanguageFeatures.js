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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainThreadDocumentRangeSemanticTokensProvider = exports.MainThreadDocumentSemanticTokensProvider = exports.MainThreadLanguageFeatures = void 0;
const dataTransfer_js_1 = require("../../../base/common/dataTransfer.js");
const errors_js_1 = require("../../../base/common/errors.js");
const event_js_1 = require("../../../base/common/event.js");
const hierarchicalKind_js_1 = require("../../../base/common/hierarchicalKind.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const map_js_1 = require("../../../base/common/map.js");
const marshalling_js_1 = require("../../../base/common/marshalling.js");
const objects_js_1 = require("../../../base/common/objects.js");
const uri_js_1 = require("../../../base/common/uri.js");
const languages = __importStar(require("../../../editor/common/languages.js"));
const semanticTokensDto_js_1 = require("../../../editor/common/services/semanticTokensDto.js");
const mainThreadBulkEdits_js_1 = require("./mainThreadBulkEdits.js");
const typeConvert = __importStar(require("../common/extHostTypeConverters.js"));
const dataTransferCache_js_1 = require("../common/shared/dataTransferCache.js");
const callh = __importStar(require("../../contrib/callHierarchy/common/callHierarchy.js"));
const search = __importStar(require("../../contrib/search/common/search.js"));
const typeh = __importStar(require("../../contrib/typeHierarchy/common/typeHierarchy.js"));
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
const extHostTypes_js_1 = require("../common/extHostTypes.js");
const forwardingTelemetryService_js_1 = require("../../../platform/dataChannel/browser/forwardingTelemetryService.js");
const textModelEditSource_js_1 = require("../../../editor/common/textModelEditSource.js");
const telemetry_js_1 = require("../../../editor/contrib/inlineCompletions/browser/telemetry.js");
let MainThreadLanguageFeatures = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadLanguageFeatures)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = lifecycle_js_1.Disposable;
    var MainThreadLanguageFeatures = _classThis = class extends _classSuper {
        constructor(extHostContext, _languageService, _languageConfigurationService, _languageFeaturesService, _uriIdentService, _instantiationService, _inlineCompletionsUnificationService) {
            super();
            this._languageService = _languageService;
            this._languageConfigurationService = _languageConfigurationService;
            this._languageFeaturesService = _languageFeaturesService;
            this._uriIdentService = _uriIdentService;
            this._instantiationService = _instantiationService;
            this._inlineCompletionsUnificationService = _inlineCompletionsUnificationService;
            this._registrations = this._register(new lifecycle_js_1.DisposableMap());
            // --- copy paste action provider
            this._pasteEditProviders = new Map();
            // --- document drop Edits
            this._documentOnDropEditProviders = new Map();
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostLanguageFeatures);
            if (this._languageService) {
                const updateAllWordDefinitions = () => {
                    const wordDefinitionDtos = [];
                    for (const languageId of _languageService.getRegisteredLanguageIds()) {
                        const wordDefinition = this._languageConfigurationService.getLanguageConfiguration(languageId).getWordDefinition();
                        wordDefinitionDtos.push({
                            languageId: languageId,
                            regexSource: wordDefinition.source,
                            regexFlags: wordDefinition.flags
                        });
                    }
                    this._proxy.$setWordDefinitions(wordDefinitionDtos);
                };
                this._register(this._languageConfigurationService.onDidChange((e) => {
                    if (!e.languageId) {
                        updateAllWordDefinitions();
                    }
                    else {
                        const wordDefinition = this._languageConfigurationService.getLanguageConfiguration(e.languageId).getWordDefinition();
                        this._proxy.$setWordDefinitions([{
                                languageId: e.languageId,
                                regexSource: wordDefinition.source,
                                regexFlags: wordDefinition.flags
                            }]);
                    }
                }));
                updateAllWordDefinitions();
            }
            if (this._inlineCompletionsUnificationService) {
                this._register(this._inlineCompletionsUnificationService.onDidStateChange(() => {
                    this._proxy.$acceptInlineCompletionsUnificationState(this._inlineCompletionsUnificationService.state);
                }));
                this._proxy.$acceptInlineCompletionsUnificationState(this._inlineCompletionsUnificationService.state);
            }
        }
        $unregister(handle) {
            this._registrations.deleteAndDispose(handle);
        }
        static _reviveLocationDto(data) {
            if (!data) {
                return data;
            }
            else if (Array.isArray(data)) {
                data.forEach(l => MainThreadLanguageFeatures._reviveLocationDto(l));
                return data;
            }
            else {
                data.uri = uri_js_1.URI.revive(data.uri);
                return data;
            }
        }
        static _reviveLocationLinkDto(data) {
            if (!data) {
                return data;
            }
            else if (Array.isArray(data)) {
                data.forEach(l => MainThreadLanguageFeatures._reviveLocationLinkDto(l));
                return data;
            }
            else {
                data.uri = uri_js_1.URI.revive(data.uri);
                return data;
            }
        }
        static _reviveWorkspaceSymbolDto(data) {
            if (!data) {
                return data;
            }
            else if (Array.isArray(data)) {
                data.forEach(MainThreadLanguageFeatures._reviveWorkspaceSymbolDto);
                return data;
            }
            else {
                data.location = MainThreadLanguageFeatures._reviveLocationDto(data.location);
                return data;
            }
        }
        static _reviveCodeActionDto(data, uriIdentService) {
            data?.forEach(code => (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(code.edit, uriIdentService));
            return data;
        }
        static _reviveLinkDTO(data) {
            if (data.url && typeof data.url !== 'string') {
                data.url = uri_js_1.URI.revive(data.url);
            }
            return data;
        }
        static _reviveCallHierarchyItemDto(data) {
            if (data) {
                data.uri = uri_js_1.URI.revive(data.uri);
            }
            return data;
        }
        static _reviveTypeHierarchyItemDto(data) {
            if (data) {
                data.uri = uri_js_1.URI.revive(data.uri);
            }
            return data;
        }
        //#endregion
        // --- outline
        $registerDocumentSymbolProvider(handle, selector, displayName) {
            this._registrations.set(handle, this._languageFeaturesService.documentSymbolProvider.register(selector, {
                displayName,
                provideDocumentSymbols: (model, token) => {
                    return this._proxy.$provideDocumentSymbols(handle, model.uri, token);
                }
            }));
        }
        // --- code lens
        $registerCodeLensSupport(handle, selector, eventHandle) {
            const provider = {
                provideCodeLenses: async (model, token) => {
                    const listDto = await this._proxy.$provideCodeLenses(handle, model.uri, token);
                    if (!listDto) {
                        return undefined;
                    }
                    return {
                        lenses: listDto.lenses,
                        dispose: () => listDto.cacheId && this._proxy.$releaseCodeLenses(handle, listDto.cacheId)
                    };
                },
                resolveCodeLens: async (model, codeLens, token) => {
                    const result = await this._proxy.$resolveCodeLens(handle, codeLens, token);
                    if (!result || token.isCancellationRequested) {
                        return undefined;
                    }
                    return {
                        ...result,
                        range: model.validateRange(result.range),
                    };
                }
            };
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                provider.onDidChange = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.codeLensProvider.register(selector, provider));
        }
        $emitCodeLensEvent(eventHandle, event) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(event);
            }
        }
        // --- declaration
        $registerDefinitionSupport(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.definitionProvider.register(selector, {
                provideDefinition: (model, position, token) => {
                    return this._proxy.$provideDefinition(handle, model.uri, position, token).then(MainThreadLanguageFeatures._reviveLocationLinkDto);
                }
            }));
        }
        $registerDeclarationSupport(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.declarationProvider.register(selector, {
                provideDeclaration: (model, position, token) => {
                    return this._proxy.$provideDeclaration(handle, model.uri, position, token).then(MainThreadLanguageFeatures._reviveLocationLinkDto);
                }
            }));
        }
        $registerImplementationSupport(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.implementationProvider.register(selector, {
                provideImplementation: (model, position, token) => {
                    return this._proxy.$provideImplementation(handle, model.uri, position, token).then(MainThreadLanguageFeatures._reviveLocationLinkDto);
                }
            }));
        }
        $registerTypeDefinitionSupport(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.typeDefinitionProvider.register(selector, {
                provideTypeDefinition: (model, position, token) => {
                    return this._proxy.$provideTypeDefinition(handle, model.uri, position, token).then(MainThreadLanguageFeatures._reviveLocationLinkDto);
                }
            }));
        }
        // --- extra info
        $registerHoverProvider(handle, selector) {
            /*
            const hoverFinalizationRegistry = new FinalizationRegistry((hoverId: number) => {
                this._proxy.$releaseHover(handle, hoverId);
            });
            */
            this._registrations.set(handle, this._languageFeaturesService.hoverProvider.register(selector, {
                provideHover: async (model, position, token, context) => {
                    const serializedContext = {
                        verbosityRequest: context?.verbosityRequest ? {
                            verbosityDelta: context.verbosityRequest.verbosityDelta,
                            previousHover: { id: context.verbosityRequest.previousHover.id }
                        } : undefined,
                    };
                    const hover = await this._proxy.$provideHover(handle, model.uri, position, serializedContext, token);
                    // hoverFinalizationRegistry.register(hover, hover.id);
                    return hover;
                }
            }));
        }
        // --- debug hover
        $registerEvaluatableExpressionProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.evaluatableExpressionProvider.register(selector, {
                provideEvaluatableExpression: (model, position, token) => {
                    return this._proxy.$provideEvaluatableExpression(handle, model.uri, position, token);
                }
            }));
        }
        // --- inline values
        $registerInlineValuesProvider(handle, selector, eventHandle) {
            const provider = {
                provideInlineValues: (model, viewPort, context, token) => {
                    return this._proxy.$provideInlineValues(handle, model.uri, viewPort, context, token);
                }
            };
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                provider.onDidChangeInlineValues = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.inlineValuesProvider.register(selector, provider));
        }
        $emitInlineValuesEvent(eventHandle, event) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(event);
            }
        }
        // --- occurrences
        $registerDocumentHighlightProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.documentHighlightProvider.register(selector, {
                provideDocumentHighlights: (model, position, token) => {
                    return this._proxy.$provideDocumentHighlights(handle, model.uri, position, token);
                }
            }));
        }
        $registerMultiDocumentHighlightProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.multiDocumentHighlightProvider.register(selector, {
                selector: selector,
                provideMultiDocumentHighlights: (model, position, otherModels, token) => {
                    return this._proxy.$provideMultiDocumentHighlights(handle, model.uri, position, otherModels.map(model => model.uri), token).then(dto => {
                        // dto should be non-null + non-undefined
                        // dto length of 0 is valid, just no highlights, pass this through.
                        if (dto === undefined || dto === null) {
                            return undefined;
                        }
                        const result = new map_js_1.ResourceMap();
                        dto?.forEach(value => {
                            // check if the URI exists already, if so, combine the highlights, otherwise create a new entry
                            const uri = uri_js_1.URI.revive(value.uri);
                            if (result.has(uri)) {
                                result.get(uri).push(...value.highlights);
                            }
                            else {
                                result.set(uri, value.highlights);
                            }
                        });
                        return result;
                    });
                }
            }));
        }
        // --- linked editing
        $registerLinkedEditingRangeProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.linkedEditingRangeProvider.register(selector, {
                provideLinkedEditingRanges: async (model, position, token) => {
                    const res = await this._proxy.$provideLinkedEditingRanges(handle, model.uri, position, token);
                    if (res) {
                        return {
                            ranges: res.ranges,
                            wordPattern: res.wordPattern ? MainThreadLanguageFeatures._reviveRegExp(res.wordPattern) : undefined
                        };
                    }
                    return undefined;
                }
            }));
        }
        // --- references
        $registerReferenceSupport(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.referenceProvider.register(selector, {
                provideReferences: (model, position, context, token) => {
                    return this._proxy.$provideReferences(handle, model.uri, position, context, token).then(MainThreadLanguageFeatures._reviveLocationDto);
                }
            }));
        }
        // --- code actions
        $registerCodeActionSupport(handle, selector, metadata, displayName, extensionId, supportsResolve) {
            const provider = {
                provideCodeActions: async (model, rangeOrSelection, context, token) => {
                    const listDto = await this._proxy.$provideCodeActions(handle, model.uri, rangeOrSelection, context, token);
                    if (!listDto) {
                        return undefined;
                    }
                    return {
                        actions: MainThreadLanguageFeatures._reviveCodeActionDto(listDto.actions, this._uriIdentService),
                        dispose: () => {
                            if (typeof listDto.cacheId === 'number') {
                                this._proxy.$releaseCodeActions(handle, listDto.cacheId);
                            }
                        }
                    };
                },
                providedCodeActionKinds: metadata.providedKinds,
                documentation: metadata.documentation,
                displayName,
                extensionId,
            };
            if (supportsResolve) {
                provider.resolveCodeAction = async (codeAction, token) => {
                    const resolved = await this._proxy.$resolveCodeAction(handle, codeAction.cacheId, token);
                    if (resolved.edit) {
                        codeAction.edit = (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(resolved.edit, this._uriIdentService);
                    }
                    if (resolved.command) {
                        codeAction.command = resolved.command;
                    }
                    return codeAction;
                };
            }
            this._registrations.set(handle, this._languageFeaturesService.codeActionProvider.register(selector, provider));
        }
        $registerPasteEditProvider(handle, selector, metadata) {
            const provider = new MainThreadPasteEditProvider(handle, this._proxy, metadata, this._uriIdentService);
            this._pasteEditProviders.set(handle, provider);
            this._registrations.set(handle, (0, lifecycle_js_1.combinedDisposable)(this._languageFeaturesService.documentPasteEditProvider.register(selector, provider), (0, lifecycle_js_1.toDisposable)(() => this._pasteEditProviders.delete(handle))));
        }
        $resolvePasteFileData(handle, requestId, dataId) {
            const provider = this._pasteEditProviders.get(handle);
            if (!provider) {
                throw new Error('Could not find provider');
            }
            return provider.resolveFileData(requestId, dataId);
        }
        // --- formatting
        $registerDocumentFormattingSupport(handle, selector, extensionId, displayName) {
            this._registrations.set(handle, this._languageFeaturesService.documentFormattingEditProvider.register(selector, {
                extensionId,
                displayName,
                provideDocumentFormattingEdits: (model, options, token) => {
                    return this._proxy.$provideDocumentFormattingEdits(handle, model.uri, options, token);
                }
            }));
        }
        $registerRangeFormattingSupport(handle, selector, extensionId, displayName, supportsRanges) {
            this._registrations.set(handle, this._languageFeaturesService.documentRangeFormattingEditProvider.register(selector, {
                extensionId,
                displayName,
                provideDocumentRangeFormattingEdits: (model, range, options, token) => {
                    return this._proxy.$provideDocumentRangeFormattingEdits(handle, model.uri, range, options, token);
                },
                provideDocumentRangesFormattingEdits: !supportsRanges
                    ? undefined
                    : (model, ranges, options, token) => {
                        return this._proxy.$provideDocumentRangesFormattingEdits(handle, model.uri, ranges, options, token);
                    },
            }));
        }
        $registerOnTypeFormattingSupport(handle, selector, autoFormatTriggerCharacters, extensionId) {
            this._registrations.set(handle, this._languageFeaturesService.onTypeFormattingEditProvider.register(selector, {
                extensionId,
                autoFormatTriggerCharacters,
                provideOnTypeFormattingEdits: (model, position, ch, options, token) => {
                    return this._proxy.$provideOnTypeFormattingEdits(handle, model.uri, position, ch, options, token);
                }
            }));
        }
        // --- navigate type
        $registerNavigateTypeSupport(handle, supportsResolve) {
            let lastResultId;
            const provider = {
                provideWorkspaceSymbols: async (search, token) => {
                    const result = await this._proxy.$provideWorkspaceSymbols(handle, search, token);
                    if (lastResultId !== undefined) {
                        this._proxy.$releaseWorkspaceSymbols(handle, lastResultId);
                    }
                    lastResultId = result.cacheId;
                    return MainThreadLanguageFeatures._reviveWorkspaceSymbolDto(result.symbols);
                }
            };
            if (supportsResolve) {
                provider.resolveWorkspaceSymbol = async (item, token) => {
                    const resolvedItem = await this._proxy.$resolveWorkspaceSymbol(handle, item, token);
                    return resolvedItem && MainThreadLanguageFeatures._reviveWorkspaceSymbolDto(resolvedItem);
                };
            }
            this._registrations.set(handle, search.WorkspaceSymbolProviderRegistry.register(provider));
        }
        // --- rename
        $registerRenameSupport(handle, selector, supportResolveLocation) {
            this._registrations.set(handle, this._languageFeaturesService.renameProvider.register(selector, {
                provideRenameEdits: (model, position, newName, token) => {
                    return this._proxy.$provideRenameEdits(handle, model.uri, position, newName, token).then(data => (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(data, this._uriIdentService));
                },
                resolveRenameLocation: supportResolveLocation
                    ? (model, position, token) => this._proxy.$resolveRenameLocation(handle, model.uri, position, token)
                    : undefined
            }));
        }
        $registerNewSymbolNamesProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.newSymbolNamesProvider.register(selector, {
                supportsAutomaticNewSymbolNamesTriggerKind: this._proxy.$supportsAutomaticNewSymbolNamesTriggerKind(handle),
                provideNewSymbolNames: (model, range, triggerKind, token) => {
                    return this._proxy.$provideNewSymbolNames(handle, model.uri, range, triggerKind, token);
                }
            }));
        }
        // --- semantic tokens
        $registerDocumentSemanticTokensProvider(handle, selector, legend, eventHandle) {
            let event = undefined;
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                event = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.documentSemanticTokensProvider.register(selector, new MainThreadDocumentSemanticTokensProvider(this._proxy, handle, legend, event)));
        }
        $emitDocumentSemanticTokensEvent(eventHandle) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(undefined);
            }
        }
        $emitDocumentRangeSemanticTokensEvent(eventHandle) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(undefined);
            }
        }
        $registerDocumentRangeSemanticTokensProvider(handle, selector, legend, eventHandle) {
            let event = undefined;
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                event = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.documentRangeSemanticTokensProvider.register(selector, new MainThreadDocumentRangeSemanticTokensProvider(this._proxy, handle, legend, event)));
        }
        // --- suggest
        static _inflateSuggestDto(defaultRange, data, extensionId) {
            const label = data[extHost_protocol_js_1.ISuggestDataDtoField.label];
            const commandId = data[extHost_protocol_js_1.ISuggestDataDtoField.commandId];
            const commandIdent = data[extHost_protocol_js_1.ISuggestDataDtoField.commandIdent];
            const commitChars = data[extHost_protocol_js_1.ISuggestDataDtoField.commitCharacters];
            let command;
            if (commandId) {
                command = {
                    $ident: commandIdent,
                    id: commandId,
                    title: '',
                    arguments: commandIdent ? [commandIdent] : data[extHost_protocol_js_1.ISuggestDataDtoField.commandArguments], // Automatically fill in ident as first argument
                };
            }
            return {
                label,
                extensionId,
                kind: data[extHost_protocol_js_1.ISuggestDataDtoField.kind] ?? languages.CompletionItemKind.Property,
                tags: data[extHost_protocol_js_1.ISuggestDataDtoField.kindModifier],
                detail: data[extHost_protocol_js_1.ISuggestDataDtoField.detail],
                documentation: data[extHost_protocol_js_1.ISuggestDataDtoField.documentation],
                sortText: data[extHost_protocol_js_1.ISuggestDataDtoField.sortText],
                filterText: data[extHost_protocol_js_1.ISuggestDataDtoField.filterText],
                preselect: data[extHost_protocol_js_1.ISuggestDataDtoField.preselect],
                insertText: data[extHost_protocol_js_1.ISuggestDataDtoField.insertText] ?? (typeof label === 'string' ? label : label.label),
                range: data[extHost_protocol_js_1.ISuggestDataDtoField.range] ?? defaultRange,
                insertTextRules: data[extHost_protocol_js_1.ISuggestDataDtoField.insertTextRules],
                commitCharacters: commitChars ? Array.from(commitChars) : undefined,
                additionalTextEdits: data[extHost_protocol_js_1.ISuggestDataDtoField.additionalTextEdits],
                command,
                // not-standard
                _id: data.x,
            };
        }
        $registerCompletionsProvider(handle, selector, triggerCharacters, supportsResolveDetails, extensionId) {
            const provider = {
                triggerCharacters,
                _debugDisplayName: `${extensionId.value}(${triggerCharacters.join('')})`,
                provideCompletionItems: async (model, position, context, token) => {
                    const result = await this._proxy.$provideCompletionItems(handle, model.uri, position, context, token);
                    if (!result) {
                        return result;
                    }
                    return {
                        suggestions: result[extHost_protocol_js_1.ISuggestResultDtoField.completions].map(d => MainThreadLanguageFeatures._inflateSuggestDto(result[extHost_protocol_js_1.ISuggestResultDtoField.defaultRanges], d, extensionId)),
                        incomplete: result[extHost_protocol_js_1.ISuggestResultDtoField.isIncomplete] || false,
                        duration: result[extHost_protocol_js_1.ISuggestResultDtoField.duration],
                        dispose: () => {
                            if (typeof result.x === 'number') {
                                this._proxy.$releaseCompletionItems(handle, result.x);
                            }
                        }
                    };
                }
            };
            if (supportsResolveDetails) {
                provider.resolveCompletionItem = (suggestion, token) => {
                    return this._proxy.$resolveCompletionItem(handle, suggestion._id, token).then(result => {
                        if (!result) {
                            return suggestion;
                        }
                        const newSuggestion = MainThreadLanguageFeatures._inflateSuggestDto(suggestion.range, result, extensionId);
                        return (0, objects_js_1.mixin)(suggestion, newSuggestion, true);
                    });
                };
            }
            this._registrations.set(handle, this._languageFeaturesService.completionProvider.register(selector, provider));
        }
        $registerInlineCompletionsSupport(handle, selector, supportsHandleEvents, extensionId, extensionVersion, groupId, yieldsToExtensionIds, displayName, debounceDelayMs, excludesExtensionIds, supportsOnDidChange, supportsSetModelId, initialModelInfo, supportsOnDidChangeModelInfo) {
            const providerId = new languages.ProviderId(extensionId, extensionVersion, groupId);
            const provider = this._instantiationService.createInstance(ExtensionBackedInlineCompletionsProvider, handle, groupId ?? extensionId, providerId, yieldsToExtensionIds, excludesExtensionIds, debounceDelayMs, displayName, initialModelInfo, supportsHandleEvents, supportsSetModelId, supportsOnDidChange, supportsOnDidChangeModelInfo, selector, this._proxy);
            this._registrations.set(handle, provider);
        }
        $emitInlineCompletionsChange(handle) {
            const obj = this._registrations.get(handle);
            if (obj instanceof ExtensionBackedInlineCompletionsProvider) {
                obj._emitDidChange();
            }
        }
        $emitInlineCompletionModelInfoChange(handle, data) {
            const obj = this._registrations.get(handle);
            if (obj instanceof ExtensionBackedInlineCompletionsProvider) {
                obj._setModelInfo(data);
            }
        }
        // --- parameter hints
        $registerSignatureHelpProvider(handle, selector, metadata) {
            this._registrations.set(handle, this._languageFeaturesService.signatureHelpProvider.register(selector, {
                signatureHelpTriggerCharacters: metadata.triggerCharacters,
                signatureHelpRetriggerCharacters: metadata.retriggerCharacters,
                provideSignatureHelp: async (model, position, token, context) => {
                    const result = await this._proxy.$provideSignatureHelp(handle, model.uri, position, context, token);
                    if (!result) {
                        return undefined;
                    }
                    return {
                        value: result,
                        dispose: () => {
                            this._proxy.$releaseSignatureHelp(handle, result.id);
                        }
                    };
                }
            }));
        }
        // --- inline hints
        $registerInlayHintsProvider(handle, selector, supportsResolve, eventHandle, displayName) {
            const provider = {
                displayName,
                provideInlayHints: async (model, range, token) => {
                    const result = await this._proxy.$provideInlayHints(handle, model.uri, range, token);
                    if (!result) {
                        return;
                    }
                    return {
                        hints: (0, marshalling_js_1.revive)(result.hints),
                        dispose: () => {
                            if (result.cacheId) {
                                this._proxy.$releaseInlayHints(handle, result.cacheId);
                            }
                        }
                    };
                }
            };
            if (supportsResolve) {
                provider.resolveInlayHint = async (hint, token) => {
                    const dto = hint;
                    if (!dto.cacheId) {
                        return hint;
                    }
                    const result = await this._proxy.$resolveInlayHint(handle, dto.cacheId, token);
                    if (token.isCancellationRequested) {
                        throw new errors_js_1.CancellationError();
                    }
                    if (!result) {
                        return hint;
                    }
                    return {
                        ...hint,
                        tooltip: result.tooltip,
                        label: (0, marshalling_js_1.revive)(result.label),
                        textEdits: result.textEdits
                    };
                };
            }
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                provider.onDidChangeInlayHints = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.inlayHintsProvider.register(selector, provider));
        }
        $emitInlayHintsEvent(eventHandle) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(undefined);
            }
        }
        // --- links
        $registerDocumentLinkProvider(handle, selector, supportsResolve) {
            const provider = {
                provideLinks: (model, token) => {
                    return this._proxy.$provideDocumentLinks(handle, model.uri, token).then(dto => {
                        if (!dto) {
                            return undefined;
                        }
                        return {
                            links: dto.links.map(MainThreadLanguageFeatures._reviveLinkDTO),
                            dispose: () => {
                                if (typeof dto.cacheId === 'number') {
                                    this._proxy.$releaseDocumentLinks(handle, dto.cacheId);
                                }
                            }
                        };
                    });
                }
            };
            if (supportsResolve) {
                provider.resolveLink = (link, token) => {
                    const dto = link;
                    if (!dto.cacheId) {
                        return link;
                    }
                    return this._proxy.$resolveDocumentLink(handle, dto.cacheId, token).then(obj => {
                        return obj && MainThreadLanguageFeatures._reviveLinkDTO(obj);
                    });
                };
            }
            this._registrations.set(handle, this._languageFeaturesService.linkProvider.register(selector, provider));
        }
        // --- colors
        $registerDocumentColorProvider(handle, selector) {
            const proxy = this._proxy;
            this._registrations.set(handle, this._languageFeaturesService.colorProvider.register(selector, {
                provideDocumentColors: (model, token) => {
                    return proxy.$provideDocumentColors(handle, model.uri, token)
                        .then(documentColors => {
                        return documentColors.map(documentColor => {
                            const [red, green, blue, alpha] = documentColor.color;
                            const color = {
                                red: red,
                                green: green,
                                blue: blue,
                                alpha
                            };
                            return {
                                color,
                                range: documentColor.range
                            };
                        });
                    });
                },
                provideColorPresentations: (model, colorInfo, token) => {
                    return proxy.$provideColorPresentations(handle, model.uri, {
                        color: [colorInfo.color.red, colorInfo.color.green, colorInfo.color.blue, colorInfo.color.alpha],
                        range: colorInfo.range
                    }, token);
                }
            }));
        }
        // --- folding
        $registerFoldingRangeProvider(handle, selector, extensionId, eventHandle) {
            const provider = {
                id: extensionId.value,
                provideFoldingRanges: (model, context, token) => {
                    return this._proxy.$provideFoldingRanges(handle, model.uri, context, token);
                }
            };
            if (typeof eventHandle === 'number') {
                const emitter = new event_js_1.Emitter();
                this._registrations.set(eventHandle, emitter);
                provider.onDidChange = emitter.event;
            }
            this._registrations.set(handle, this._languageFeaturesService.foldingRangeProvider.register(selector, provider));
        }
        $emitFoldingRangeEvent(eventHandle, event) {
            const obj = this._registrations.get(eventHandle);
            if (obj instanceof event_js_1.Emitter) {
                obj.fire(event);
            }
        }
        // -- smart select
        $registerSelectionRangeProvider(handle, selector) {
            this._registrations.set(handle, this._languageFeaturesService.selectionRangeProvider.register(selector, {
                provideSelectionRanges: (model, positions, token) => {
                    return this._proxy.$provideSelectionRanges(handle, model.uri, positions, token);
                }
            }));
        }
        // --- call hierarchy
        $registerCallHierarchyProvider(handle, selector) {
            this._registrations.set(handle, callh.CallHierarchyProviderRegistry.register(selector, {
                prepareCallHierarchy: async (document, position, token) => {
                    const items = await this._proxy.$prepareCallHierarchy(handle, document.uri, position, token);
                    if (!items || items.length === 0) {
                        return undefined;
                    }
                    return {
                        dispose: () => {
                            for (const item of items) {
                                this._proxy.$releaseCallHierarchy(handle, item._sessionId);
                            }
                        },
                        roots: items.map(MainThreadLanguageFeatures._reviveCallHierarchyItemDto)
                    };
                },
                provideOutgoingCalls: async (item, token) => {
                    const outgoing = await this._proxy.$provideCallHierarchyOutgoingCalls(handle, item._sessionId, item._itemId, token);
                    if (!outgoing) {
                        return outgoing;
                    }
                    outgoing.forEach(value => {
                        value.to = MainThreadLanguageFeatures._reviveCallHierarchyItemDto(value.to);
                    });
                    // eslint-disable-next-line local/code-no-any-casts, @typescript-eslint/no-explicit-any
                    return outgoing;
                },
                provideIncomingCalls: async (item, token) => {
                    const incoming = await this._proxy.$provideCallHierarchyIncomingCalls(handle, item._sessionId, item._itemId, token);
                    if (!incoming) {
                        return incoming;
                    }
                    incoming.forEach(value => {
                        value.from = MainThreadLanguageFeatures._reviveCallHierarchyItemDto(value.from);
                    });
                    // eslint-disable-next-line local/code-no-any-casts, @typescript-eslint/no-explicit-any
                    return incoming;
                }
            }));
        }
        // --- configuration
        static _reviveRegExp(regExp) {
            return new RegExp(regExp.pattern, regExp.flags);
        }
        static _reviveIndentationRule(indentationRule) {
            return {
                decreaseIndentPattern: MainThreadLanguageFeatures._reviveRegExp(indentationRule.decreaseIndentPattern),
                increaseIndentPattern: MainThreadLanguageFeatures._reviveRegExp(indentationRule.increaseIndentPattern),
                indentNextLinePattern: indentationRule.indentNextLinePattern ? MainThreadLanguageFeatures._reviveRegExp(indentationRule.indentNextLinePattern) : undefined,
                unIndentedLinePattern: indentationRule.unIndentedLinePattern ? MainThreadLanguageFeatures._reviveRegExp(indentationRule.unIndentedLinePattern) : undefined,
            };
        }
        static _reviveOnEnterRule(onEnterRule) {
            return {
                beforeText: MainThreadLanguageFeatures._reviveRegExp(onEnterRule.beforeText),
                afterText: onEnterRule.afterText ? MainThreadLanguageFeatures._reviveRegExp(onEnterRule.afterText) : undefined,
                previousLineText: onEnterRule.previousLineText ? MainThreadLanguageFeatures._reviveRegExp(onEnterRule.previousLineText) : undefined,
                action: onEnterRule.action
            };
        }
        static _reviveOnEnterRules(onEnterRules) {
            return onEnterRules.map(MainThreadLanguageFeatures._reviveOnEnterRule);
        }
        $setLanguageConfiguration(handle, languageId, _configuration) {
            const configuration = {
                comments: _configuration.comments,
                brackets: _configuration.brackets,
                wordPattern: _configuration.wordPattern ? MainThreadLanguageFeatures._reviveRegExp(_configuration.wordPattern) : undefined,
                indentationRules: _configuration.indentationRules ? MainThreadLanguageFeatures._reviveIndentationRule(_configuration.indentationRules) : undefined,
                onEnterRules: _configuration.onEnterRules ? MainThreadLanguageFeatures._reviveOnEnterRules(_configuration.onEnterRules) : undefined,
                autoClosingPairs: undefined,
                surroundingPairs: undefined,
                __electricCharacterSupport: undefined
            };
            if (_configuration.autoClosingPairs) {
                configuration.autoClosingPairs = _configuration.autoClosingPairs;
            }
            else if (_configuration.__characterPairSupport) {
                // backwards compatibility
                configuration.autoClosingPairs = _configuration.__characterPairSupport.autoClosingPairs;
            }
            if (_configuration.__electricCharacterSupport && _configuration.__electricCharacterSupport.docComment) {
                configuration.__electricCharacterSupport = {
                    docComment: {
                        open: _configuration.__electricCharacterSupport.docComment.open,
                        close: _configuration.__electricCharacterSupport.docComment.close
                    }
                };
            }
            if (this._languageService.isRegisteredLanguageId(languageId)) {
                this._registrations.set(handle, this._languageConfigurationService.register(languageId, configuration, 100));
            }
        }
        // --- type hierarchy
        $registerTypeHierarchyProvider(handle, selector) {
            this._registrations.set(handle, typeh.TypeHierarchyProviderRegistry.register(selector, {
                prepareTypeHierarchy: async (document, position, token) => {
                    const items = await this._proxy.$prepareTypeHierarchy(handle, document.uri, position, token);
                    if (!items) {
                        return undefined;
                    }
                    return {
                        dispose: () => {
                            for (const item of items) {
                                this._proxy.$releaseTypeHierarchy(handle, item._sessionId);
                            }
                        },
                        roots: items.map(MainThreadLanguageFeatures._reviveTypeHierarchyItemDto)
                    };
                },
                provideSupertypes: async (item, token) => {
                    const supertypes = await this._proxy.$provideTypeHierarchySupertypes(handle, item._sessionId, item._itemId, token);
                    if (!supertypes) {
                        return supertypes;
                    }
                    return supertypes.map(MainThreadLanguageFeatures._reviveTypeHierarchyItemDto);
                },
                provideSubtypes: async (item, token) => {
                    const subtypes = await this._proxy.$provideTypeHierarchySubtypes(handle, item._sessionId, item._itemId, token);
                    if (!subtypes) {
                        return subtypes;
                    }
                    return subtypes.map(MainThreadLanguageFeatures._reviveTypeHierarchyItemDto);
                }
            }));
        }
        $registerDocumentOnDropEditProvider(handle, selector, metadata) {
            const provider = new MainThreadDocumentOnDropEditProvider(handle, this._proxy, metadata, this._uriIdentService);
            this._documentOnDropEditProviders.set(handle, provider);
            this._registrations.set(handle, (0, lifecycle_js_1.combinedDisposable)(this._languageFeaturesService.documentDropEditProvider.register(selector, provider), (0, lifecycle_js_1.toDisposable)(() => this._documentOnDropEditProviders.delete(handle))));
        }
        async $resolveDocumentOnDropFileData(handle, requestId, dataId) {
            const provider = this._documentOnDropEditProviders.get(handle);
            if (!provider) {
                throw new Error('Could not find provider');
            }
            return provider.resolveDocumentOnDropFileData(requestId, dataId);
        }
    };
    __setFunctionName(_classThis, "MainThreadLanguageFeatures");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadLanguageFeatures = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadLanguageFeatures = _classThis;
})();
exports.MainThreadLanguageFeatures = MainThreadLanguageFeatures;
class MainThreadPasteEditProvider {
    constructor(_handle, _proxy, metadata, _uriIdentService) {
        this._handle = _handle;
        this._proxy = _proxy;
        this._uriIdentService = _uriIdentService;
        this.dataTransfers = new dataTransferCache_js_1.DataTransferFileCache();
        this.copyMimeTypes = metadata.copyMimeTypes ?? [];
        this.pasteMimeTypes = metadata.pasteMimeTypes ?? [];
        this.providedPasteEditKinds = metadata.providedPasteEditKinds?.map(kind => new hierarchicalKind_js_1.HierarchicalKind(kind)) ?? [];
        if (metadata.supportsCopy) {
            this.prepareDocumentPaste = async (model, selections, dataTransfer, token) => {
                const dataTransferDto = await typeConvert.DataTransfer.fromList(dataTransfer);
                if (token.isCancellationRequested) {
                    return undefined;
                }
                const newDataTransfer = await this._proxy.$prepareDocumentPaste(_handle, model.uri, selections, dataTransferDto, token);
                if (!newDataTransfer) {
                    return undefined;
                }
                const dataTransferOut = new dataTransfer_js_1.VSDataTransfer();
                for (const [type, item] of newDataTransfer.items) {
                    dataTransferOut.replace(type, (0, dataTransfer_js_1.createStringDataTransferItem)(item.asString, item.id));
                }
                return dataTransferOut;
            };
        }
        if (metadata.supportsPaste) {
            this.provideDocumentPasteEdits = async (model, selections, dataTransfer, context, token) => {
                const request = this.dataTransfers.add(dataTransfer);
                try {
                    const dataTransferDto = await typeConvert.DataTransfer.fromList(dataTransfer);
                    if (token.isCancellationRequested) {
                        return;
                    }
                    const edits = await this._proxy.$providePasteEdits(this._handle, request.id, model.uri, selections, dataTransferDto, {
                        only: context.only?.value,
                        triggerKind: context.triggerKind,
                    }, token);
                    if (!edits) {
                        return;
                    }
                    return {
                        edits: edits.map((edit) => {
                            return {
                                ...edit,
                                kind: edit.kind ? new hierarchicalKind_js_1.HierarchicalKind(edit.kind.value) : new hierarchicalKind_js_1.HierarchicalKind(''),
                                yieldTo: edit.yieldTo?.map(x => ({ kind: new hierarchicalKind_js_1.HierarchicalKind(x) })),
                                additionalEdit: edit.additionalEdit ? (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(edit.additionalEdit, this._uriIdentService, dataId => this.resolveFileData(request.id, dataId)) : undefined,
                            };
                        }),
                        dispose: () => {
                            this._proxy.$releasePasteEdits(this._handle, request.id);
                        },
                    };
                }
                finally {
                    request.dispose();
                }
            };
        }
        if (metadata.supportsResolve) {
            this.resolveDocumentPasteEdit = async (edit, token) => {
                const resolved = await this._proxy.$resolvePasteEdit(this._handle, edit._cacheId, token);
                if (typeof resolved.insertText !== 'undefined') {
                    edit.insertText = resolved.insertText;
                }
                if (resolved.additionalEdit) {
                    edit.additionalEdit = (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(resolved.additionalEdit, this._uriIdentService);
                }
                return edit;
            };
        }
    }
    resolveFileData(requestId, dataId) {
        return this.dataTransfers.resolveFileData(requestId, dataId);
    }
}
class MainThreadDocumentOnDropEditProvider {
    constructor(_handle, _proxy, metadata, _uriIdentService) {
        this._handle = _handle;
        this._proxy = _proxy;
        this._uriIdentService = _uriIdentService;
        this.dataTransfers = new dataTransferCache_js_1.DataTransferFileCache();
        this.dropMimeTypes = metadata?.dropMimeTypes ?? ['*/*'];
        this.providedDropEditKinds = metadata?.providedDropKinds?.map(kind => new hierarchicalKind_js_1.HierarchicalKind(kind));
        if (metadata?.supportsResolve) {
            this.resolveDocumentDropEdit = async (edit, token) => {
                const resolved = await this._proxy.$resolvePasteEdit(this._handle, edit._cacheId, token);
                if (resolved.additionalEdit) {
                    edit.additionalEdit = (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(resolved.additionalEdit, this._uriIdentService);
                }
                return edit;
            };
        }
    }
    async provideDocumentDropEdits(model, position, dataTransfer, token) {
        const request = this.dataTransfers.add(dataTransfer);
        try {
            const dataTransferDto = await typeConvert.DataTransfer.fromList(dataTransfer);
            if (token.isCancellationRequested) {
                return;
            }
            const edits = await this._proxy.$provideDocumentOnDropEdits(this._handle, request.id, model.uri, position, dataTransferDto, token);
            if (!edits) {
                return;
            }
            return {
                edits: edits.map(edit => {
                    return {
                        ...edit,
                        yieldTo: edit.yieldTo?.map(x => ({ kind: new hierarchicalKind_js_1.HierarchicalKind(x) })),
                        kind: edit.kind ? new hierarchicalKind_js_1.HierarchicalKind(edit.kind) : undefined,
                        additionalEdit: (0, mainThreadBulkEdits_js_1.reviveWorkspaceEditDto)(edit.additionalEdit, this._uriIdentService, dataId => this.resolveDocumentOnDropFileData(request.id, dataId)),
                    };
                }),
                dispose: () => {
                    this._proxy.$releaseDocumentOnDropEdits(this._handle, request.id);
                },
            };
        }
        finally {
            request.dispose();
        }
    }
    resolveDocumentOnDropFileData(requestId, dataId) {
        return this.dataTransfers.resolveFileData(requestId, dataId);
    }
}
class MainThreadDocumentSemanticTokensProvider {
    constructor(_proxy, _handle, _legend, onDidChange) {
        this._proxy = _proxy;
        this._handle = _handle;
        this._legend = _legend;
        this.onDidChange = onDidChange;
    }
    releaseDocumentSemanticTokens(resultId) {
        if (resultId) {
            this._proxy.$releaseDocumentSemanticTokens(this._handle, parseInt(resultId, 10));
        }
    }
    getLegend() {
        return this._legend;
    }
    async provideDocumentSemanticTokens(model, lastResultId, token) {
        const nLastResultId = lastResultId ? parseInt(lastResultId, 10) : 0;
        const encodedDto = await this._proxy.$provideDocumentSemanticTokens(this._handle, model.uri, nLastResultId, token);
        if (!encodedDto) {
            return null;
        }
        if (token.isCancellationRequested) {
            return null;
        }
        const dto = (0, semanticTokensDto_js_1.decodeSemanticTokensDto)(encodedDto);
        if (dto.type === 'full') {
            return {
                resultId: String(dto.id),
                data: dto.data
            };
        }
        return {
            resultId: String(dto.id),
            edits: dto.deltas
        };
    }
}
exports.MainThreadDocumentSemanticTokensProvider = MainThreadDocumentSemanticTokensProvider;
class MainThreadDocumentRangeSemanticTokensProvider {
    constructor(_proxy, _handle, _legend, onDidChange) {
        this._proxy = _proxy;
        this._handle = _handle;
        this._legend = _legend;
        this.onDidChange = onDidChange;
    }
    getLegend() {
        return this._legend;
    }
    async provideDocumentRangeSemanticTokens(model, range, token) {
        const encodedDto = await this._proxy.$provideDocumentRangeSemanticTokens(this._handle, model.uri, range, token);
        if (!encodedDto) {
            return null;
        }
        if (token.isCancellationRequested) {
            return null;
        }
        const dto = (0, semanticTokensDto_js_1.decodeSemanticTokensDto)(encodedDto);
        if (dto.type === 'full') {
            return {
                resultId: String(dto.id),
                data: dto.data
            };
        }
        throw new Error(`Unexpected`);
    }
}
exports.MainThreadDocumentRangeSemanticTokensProvider = MainThreadDocumentRangeSemanticTokensProvider;
class ExtensionBackedInlineCompletionsProvider extends lifecycle_js_1.Disposable {
    constructor(handle, groupId, providerId, yieldsToGroupIds, excludesGroupIds, debounceDelayMs, displayName, modelInfo, _supportsHandleEvents, _supportsSetModelId, _supportsOnDidChange, _supportsOnDidChangeModelInfo, _selector, _proxy, _languageFeaturesService, _aiEditTelemetryService, _instantiationService) {
        super();
        this.handle = handle;
        this.groupId = groupId;
        this.providerId = providerId;
        this.yieldsToGroupIds = yieldsToGroupIds;
        this.excludesGroupIds = excludesGroupIds;
        this.debounceDelayMs = debounceDelayMs;
        this.displayName = displayName;
        this.modelInfo = modelInfo;
        this._supportsHandleEvents = _supportsHandleEvents;
        this._supportsSetModelId = _supportsSetModelId;
        this._supportsOnDidChange = _supportsOnDidChange;
        this._supportsOnDidChangeModelInfo = _supportsOnDidChangeModelInfo;
        this._selector = _selector;
        this._proxy = _proxy;
        this._languageFeaturesService = _languageFeaturesService;
        this._aiEditTelemetryService = _aiEditTelemetryService;
        this._instantiationService = _instantiationService;
        this._onDidChangeEmitter = new event_js_1.Emitter();
        this._onDidChangeModelInfoEmitter = new event_js_1.Emitter();
        this.setModelId = this._supportsSetModelId ? async (modelId) => {
            await this._proxy.$handleInlineCompletionSetCurrentModelId(this.handle, modelId);
        } : undefined;
        this.onDidChangeInlineCompletions = this._supportsOnDidChange ? this._onDidChangeEmitter.event : undefined;
        this.onDidChangeModelInfo = this._supportsOnDidChangeModelInfo ? this._onDidChangeModelInfoEmitter.event : undefined;
        this._register(this._languageFeaturesService.inlineCompletionsProvider.register(this._selector, this));
    }
    _setModelInfo(newModelInfo) {
        this.modelInfo = newModelInfo;
        if (this._supportsOnDidChangeModelInfo) {
            this._onDidChangeModelInfoEmitter.fire();
        }
    }
    _emitDidChange() {
        if (this._supportsOnDidChange) {
            this._onDidChangeEmitter.fire();
        }
    }
    async provideInlineCompletions(model, position, context, token) {
        const result = await this._proxy.$provideInlineCompletions(this.handle, model.uri, position, context, token);
        return result;
    }
    async handleItemDidShow(completions, item, updatedInsertText, editDeltaInfo) {
        if (item.suggestionId === undefined) {
            item.suggestionId = this._aiEditTelemetryService.createSuggestionId({
                applyCodeBlockSuggestionId: undefined,
                feature: 'inlineSuggestion',
                source: this.providerId,
                languageId: completions.languageId,
                editDeltaInfo: editDeltaInfo,
                modeId: undefined,
                modelId: undefined,
                presentation: item.isInlineEdit ? 'nextEditSuggestion' : 'inlineCompletion',
            });
        }
        if (this._supportsHandleEvents) {
            await this._proxy.$handleInlineCompletionDidShow(this.handle, completions.pid, item.idx, updatedInsertText);
        }
    }
    async handlePartialAccept(completions, item, acceptedCharacters, info) {
        if (this._supportsHandleEvents) {
            await this._proxy.$handleInlineCompletionPartialAccept(this.handle, completions.pid, item.idx, acceptedCharacters, info);
        }
    }
    async handleEndOfLifetime(completions, item, reason, lifetimeSummary) {
        function mapReason(reason, f) {
            if (reason.kind === languages.InlineCompletionEndOfLifeReasonKind.Ignored) {
                return {
                    ...reason,
                    supersededBy: reason.supersededBy ? f(reason.supersededBy) : undefined,
                };
            }
            return reason;
        }
        if (this._supportsHandleEvents) {
            await this._proxy.$handleInlineCompletionEndOfLifetime(this.handle, completions.pid, item.idx, mapReason(reason, i => ({ pid: completions.pid, idx: i.idx })));
        }
        if (reason.kind === languages.InlineCompletionEndOfLifeReasonKind.Accepted) {
            if (item.suggestionId !== undefined) {
                this._aiEditTelemetryService.handleCodeAccepted({
                    suggestionId: item.suggestionId,
                    feature: 'inlineSuggestion',
                    source: this.providerId,
                    languageId: completions.languageId,
                    editDeltaInfo: textModelEditSource_js_1.EditDeltaInfo.tryCreate(lifetimeSummary.lineCountModified, lifetimeSummary.lineCountOriginal, lifetimeSummary.characterCountModified, lifetimeSummary.characterCountOriginal),
                    modeId: undefined,
                    modelId: undefined,
                    presentation: item.isInlineEdit ? 'nextEditSuggestion' : 'inlineCompletion',
                    acceptanceMethod: 'accept',
                    applyCodeBlockSuggestionId: undefined,
                });
            }
        }
        const endOfLifeSummary = {
            opportunityId: lifetimeSummary.requestUuid,
            correlationId: lifetimeSummary.correlationId,
            shown: lifetimeSummary.shown,
            shownDuration: lifetimeSummary.shownDuration,
            shownDurationUncollapsed: lifetimeSummary.shownDurationUncollapsed,
            timeUntilShown: lifetimeSummary.timeUntilShown,
            timeUntilProviderRequest: lifetimeSummary.timeUntilProviderRequest,
            timeUntilProviderResponse: lifetimeSummary.timeUntilProviderResponse,
            editorType: lifetimeSummary.editorType,
            viewKind: lifetimeSummary.viewKind,
            preceeded: lifetimeSummary.preceeded,
            requestReason: lifetimeSummary.requestReason,
            typingInterval: lifetimeSummary.typingInterval,
            typingIntervalCharacterCount: lifetimeSummary.typingIntervalCharacterCount,
            languageId: lifetimeSummary.languageId,
            cursorColumnDistance: lifetimeSummary.cursorColumnDistance,
            cursorLineDistance: lifetimeSummary.cursorLineDistance,
            lineCountOriginal: lifetimeSummary.lineCountOriginal,
            lineCountModified: lifetimeSummary.lineCountModified,
            characterCountOriginal: lifetimeSummary.characterCountOriginal,
            characterCountModified: lifetimeSummary.characterCountModified,
            disjointReplacements: lifetimeSummary.disjointReplacements,
            sameShapeReplacements: lifetimeSummary.sameShapeReplacements,
            selectedSuggestionInfo: lifetimeSummary.selectedSuggestionInfo,
            extensionId: this.providerId.extensionId,
            extensionVersion: this.providerId.extensionVersion,
            groupId: extractEngineFromCorrelationId(lifetimeSummary.correlationId) ?? this.groupId,
            skuPlan: lifetimeSummary.skuPlan,
            skuType: lifetimeSummary.skuType,
            performanceMarkers: lifetimeSummary.performanceMarkers,
            availableProviders: lifetimeSummary.availableProviders,
            partiallyAccepted: lifetimeSummary.partiallyAccepted,
            partiallyAcceptedCountSinceOriginal: lifetimeSummary.partiallyAcceptedCountSinceOriginal,
            partiallyAcceptedRatioSinceOriginal: lifetimeSummary.partiallyAcceptedRatioSinceOriginal,
            partiallyAcceptedCharactersSinceOriginal: lifetimeSummary.partiallyAcceptedCharactersSinceOriginal,
            superseded: reason.kind === extHostTypes_js_1.InlineCompletionEndOfLifeReasonKind.Ignored && !!reason.supersededBy,
            reason: reason.kind === extHostTypes_js_1.InlineCompletionEndOfLifeReasonKind.Accepted ? 'accepted'
                : reason.kind === extHostTypes_js_1.InlineCompletionEndOfLifeReasonKind.Rejected ? 'rejected'
                    : reason.kind === extHostTypes_js_1.InlineCompletionEndOfLifeReasonKind.Ignored ? 'ignored' : undefined,
            acceptedAlternativeAction: reason.kind === extHostTypes_js_1.InlineCompletionEndOfLifeReasonKind.Accepted && reason.alternativeAction,
            noSuggestionReason: undefined,
            notShownReason: lifetimeSummary.notShownReason,
            renameCreated: lifetimeSummary.renameCreated,
            renameDuration: lifetimeSummary.renameDuration,
            renameTimedOut: lifetimeSummary.renameTimedOut,
            renameDroppedOtherEdits: lifetimeSummary.renameDroppedOtherEdits,
            renameDroppedRenameEdits: lifetimeSummary.renameDroppedRenameEdits,
            editKind: lifetimeSummary.editKind,
            longDistanceHintVisible: lifetimeSummary.longDistanceHintVisible,
            longDistanceHintDistance: lifetimeSummary.longDistanceHintDistance,
            ...(0, forwardingTelemetryService_js_1.forwardToChannelIf)((0, forwardingTelemetryService_js_1.isCopilotLikeExtension)(this.providerId.extensionId)),
        };
        const dataChannelForwardingTelemetryService = this._instantiationService.createInstance(forwardingTelemetryService_js_1.DataChannelForwardingTelemetryService);
        (0, telemetry_js_1.sendInlineCompletionsEndOfLifeTelemetry)(dataChannelForwardingTelemetryService, endOfLifeSummary);
    }
    disposeInlineCompletions(completions, reason) {
        this._proxy.$freeInlineCompletionsList(this.handle, completions.pid, reason);
    }
    async handleRejection(completions, item) {
        if (this._supportsHandleEvents) {
            await this._proxy.$handleInlineCompletionRejection(this.handle, completions.pid, item.idx);
        }
    }
    toString() {
        return `InlineCompletionsProvider(${this.providerId.toString()})`;
    }
}
function extractEngineFromCorrelationId(correlationId) {
    if (!correlationId) {
        return undefined;
    }
    try {
        const parsed = JSON.parse(correlationId);
        if (typeof parsed === 'object' && parsed !== null && typeof parsed.engine === 'string') {
            return parsed.engine;
        }
        return undefined;
    }
    catch {
        return undefined;
    }
}
