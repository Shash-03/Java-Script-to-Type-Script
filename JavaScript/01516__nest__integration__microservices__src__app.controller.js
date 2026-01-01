"use strict";
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
let AppController = (() => {
    let _classDecorators = [(0, common_1.Controller)()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _client_decorators;
    let _client_initializers = [];
    let _client_extraInitializers = [];
    let _call_decorators;
    let _callWithClientUseFactory_decorators;
    let _callWithClientUseClass_decorators;
    let _stream_decorators;
    let _concurrent_decorators;
    let _serializeError_decorators;
    let _sum_decorators;
    let _asyncSum_decorators;
    let _streamSum_decorators;
    let _streaming_decorators;
    let _throwAnError_decorators;
    let _sendNotification_decorators;
    let _eventHandler_decorators;
    var AppController = _classThis = class {
        constructor(useClassClient, useFactoryClient, customClient) {
            this.useClassClient = (__runInitializers(this, _instanceExtraInitializers), useClassClient);
            this.useFactoryClient = useFactoryClient;
            this.customClient = customClient;
            this.client = __runInitializers(this, _client_initializers, void 0);
            __runInitializers(this, _client_extraInitializers);
            this.useClassClient = useClassClient;
            this.useFactoryClient = useFactoryClient;
            this.customClient = customClient;
        }
        call(cmd, data) {
            return this.client.send({ cmd }, data);
        }
        callWithClientUseFactory(cmd, data) {
            return this.useFactoryClient.send({ cmd }, data);
        }
        callWithClientUseClass(cmd, data) {
            return this.useClassClient.send({ cmd }, data);
        }
        stream(data) {
            return this.client
                .send({ cmd: 'streaming' }, data)
                .pipe((0, operators_1.scan)((a, b) => a + b));
        }
        concurrent(data) {
            const send = async (tab) => {
                const expected = tab.reduce((a, b) => a + b);
                const result = await (0, rxjs_1.lastValueFrom)(this.client.send({ cmd: 'sum' }, tab));
                return result === expected;
            };
            return data
                .map(async (tab) => send(tab))
                .reduce(async (a, b) => (await a) && b);
        }
        serializeError(query = 'standard', body) {
            const client = query === 'custom' ? this.customClient : this.client;
            return client.send({ cmd: 'err' }, {}).pipe((0, operators_1.catchError)(err => {
                return (0, rxjs_1.of)(err instanceof microservices_1.RpcException);
            }));
        }
        sum(data) {
            return (data || []).reduce((a, b) => a + b);
        }
        async asyncSum(data) {
            return (data || []).reduce((a, b) => a + b);
        }
        streamSum(data) {
            return (0, rxjs_1.of)((data || []).reduce((a, b) => a + b));
        }
        streaming(data) {
            return (0, rxjs_1.from)(data);
        }
        throwAnError() {
            return (0, rxjs_1.throwError)(() => new Error('err'));
        }
        async sendNotification() {
            return this.client.emit('notification', true);
        }
        eventHandler(data) {
            AppController.IS_NOTIFIED = data;
        }
    };
    __setFunctionName(_classThis, "AppController");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _client_decorators = [(0, microservices_1.Client)({ transport: microservices_1.Transport.TCP })];
        _call_decorators = [(0, common_1.Post)(), (0, common_1.HttpCode)(200)];
        _callWithClientUseFactory_decorators = [(0, common_1.Post)('useFactory'), (0, common_1.HttpCode)(200)];
        _callWithClientUseClass_decorators = [(0, common_1.Post)('useClass'), (0, common_1.HttpCode)(200)];
        _stream_decorators = [(0, common_1.Post)('stream'), (0, common_1.HttpCode)(200)];
        _concurrent_decorators = [(0, common_1.Post)('concurrent'), (0, common_1.HttpCode)(200)];
        _serializeError_decorators = [(0, common_1.Post)('error'), (0, common_1.HttpCode)(200)];
        _sum_decorators = [(0, microservices_1.MessagePattern)({ cmd: 'sum' })];
        _asyncSum_decorators = [(0, microservices_1.MessagePattern)({ cmd: 'asyncSum' })];
        _streamSum_decorators = [(0, microservices_1.MessagePattern)({ cmd: 'streamSum' })];
        _streaming_decorators = [(0, microservices_1.MessagePattern)({ cmd: 'streaming' })];
        _throwAnError_decorators = [(0, microservices_1.MessagePattern)({ cmd: 'err' })];
        _sendNotification_decorators = [(0, common_1.Post)('notify')];
        _eventHandler_decorators = [(0, microservices_1.EventPattern)('notification')];
        __esDecorate(_classThis, null, _call_decorators, { kind: "method", name: "call", static: false, private: false, access: { has: obj => "call" in obj, get: obj => obj.call }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _callWithClientUseFactory_decorators, { kind: "method", name: "callWithClientUseFactory", static: false, private: false, access: { has: obj => "callWithClientUseFactory" in obj, get: obj => obj.callWithClientUseFactory }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _callWithClientUseClass_decorators, { kind: "method", name: "callWithClientUseClass", static: false, private: false, access: { has: obj => "callWithClientUseClass" in obj, get: obj => obj.callWithClientUseClass }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _stream_decorators, { kind: "method", name: "stream", static: false, private: false, access: { has: obj => "stream" in obj, get: obj => obj.stream }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _concurrent_decorators, { kind: "method", name: "concurrent", static: false, private: false, access: { has: obj => "concurrent" in obj, get: obj => obj.concurrent }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _serializeError_decorators, { kind: "method", name: "serializeError", static: false, private: false, access: { has: obj => "serializeError" in obj, get: obj => obj.serializeError }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _sum_decorators, { kind: "method", name: "sum", static: false, private: false, access: { has: obj => "sum" in obj, get: obj => obj.sum }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _asyncSum_decorators, { kind: "method", name: "asyncSum", static: false, private: false, access: { has: obj => "asyncSum" in obj, get: obj => obj.asyncSum }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _streamSum_decorators, { kind: "method", name: "streamSum", static: false, private: false, access: { has: obj => "streamSum" in obj, get: obj => obj.streamSum }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _streaming_decorators, { kind: "method", name: "streaming", static: false, private: false, access: { has: obj => "streaming" in obj, get: obj => obj.streaming }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _throwAnError_decorators, { kind: "method", name: "throwAnError", static: false, private: false, access: { has: obj => "throwAnError" in obj, get: obj => obj.throwAnError }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _sendNotification_decorators, { kind: "method", name: "sendNotification", static: false, private: false, access: { has: obj => "sendNotification" in obj, get: obj => obj.sendNotification }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _eventHandler_decorators, { kind: "method", name: "eventHandler", static: false, private: false, access: { has: obj => "eventHandler" in obj, get: obj => obj.eventHandler }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, null, _client_decorators, { kind: "field", name: "client", static: false, private: false, access: { has: obj => "client" in obj, get: obj => obj.client, set: (obj, value) => { obj.client = value; } }, metadata: _metadata }, _client_initializers, _client_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AppController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
    })();
    _classThis.IS_NOTIFIED = false;
    (() => {
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AppController = _classThis;
})();
exports.AppController = AppController;
