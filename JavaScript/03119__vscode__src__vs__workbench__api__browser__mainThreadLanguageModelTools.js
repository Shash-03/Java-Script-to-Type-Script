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
exports.MainThreadLanguageModelTools = void 0;
const cancellation_js_1 = require("../../../base/common/cancellation.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const marshalling_js_1 = require("../../../base/common/marshalling.js");
const languageModelToolsService_js_1 = require("../../contrib/chat/common/tools/languageModelToolsService.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const proxyIdentifier_js_1 = require("../../services/extensions/common/proxyIdentifier.js");
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
let MainThreadLanguageModelTools = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadLanguageModelTools)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = lifecycle_js_1.Disposable;
    var MainThreadLanguageModelTools = _classThis = class extends _classSuper {
        constructor(extHostContext, _languageModelToolsService) {
            super();
            this._languageModelToolsService = _languageModelToolsService;
            this._tools = this._register(new lifecycle_js_1.DisposableMap());
            this._runningToolCalls = new Map();
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostLanguageModelTools);
            this._register(this._languageModelToolsService.onDidChangeTools(e => this._proxy.$onDidChangeTools(this.getToolDtos())));
        }
        getToolDtos() {
            return Array.from(this._languageModelToolsService.getTools())
                .map(tool => ({
                id: tool.id,
                displayName: tool.displayName,
                toolReferenceName: tool.toolReferenceName,
                legacyToolReferenceFullNames: tool.legacyToolReferenceFullNames,
                tags: tool.tags,
                userDescription: tool.userDescription,
                modelDescription: tool.modelDescription,
                inputSchema: tool.inputSchema,
                source: tool.source,
            }));
        }
        async $getTools() {
            return this.getToolDtos();
        }
        async $invokeTool(dto, token) {
            const result = await this._languageModelToolsService.invokeTool((0, marshalling_js_1.revive)(dto), (input, token) => this._proxy.$countTokensForInvocation(dto.callId, input, token), token ?? cancellation_js_1.CancellationToken.None);
            // Only return content and metadata to EH
            const out = {
                content: result.content,
                toolMetadata: result.toolMetadata
            };
            return (0, languageModelToolsService_js_1.toolResultHasBuffers)(result) ? new proxyIdentifier_js_1.SerializableObjectWithBuffers(out) : out;
        }
        $acceptToolProgress(callId, progress) {
            this._runningToolCalls.get(callId)?.progress.report(progress);
        }
        $countTokensForInvocation(callId, input, token) {
            const fn = this._runningToolCalls.get(callId);
            if (!fn) {
                throw new Error(`Tool invocation call ${callId} not found`);
            }
            return fn.countTokens(input, token);
        }
        $registerTool(id) {
            const disposable = this._languageModelToolsService.registerToolImplementation(id, {
                invoke: async (dto, countTokens, progress, token) => {
                    try {
                        this._runningToolCalls.set(dto.callId, { countTokens, progress });
                        const resultSerialized = await this._proxy.$invokeTool(dto, token);
                        const resultDto = resultSerialized instanceof proxyIdentifier_js_1.SerializableObjectWithBuffers ? resultSerialized.value : resultSerialized;
                        return (0, marshalling_js_1.revive)(resultDto);
                    }
                    finally {
                        this._runningToolCalls.delete(dto.callId);
                    }
                },
                prepareToolInvocation: (context, token) => this._proxy.$prepareToolInvocation(id, context, token),
            });
            this._tools.set(id, disposable);
        }
        $unregisterTool(name) {
            this._tools.deleteAndDispose(name);
        }
    };
    __setFunctionName(_classThis, "MainThreadLanguageModelTools");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadLanguageModelTools = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadLanguageModelTools = _classThis;
})();
exports.MainThreadLanguageModelTools = MainThreadLanguageModelTools;
