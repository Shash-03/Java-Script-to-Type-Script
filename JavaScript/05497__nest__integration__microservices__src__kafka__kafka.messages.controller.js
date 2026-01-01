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
exports.KafkaMessagesController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const business_entity_1 = require("./entities/business.entity");
const user_entity_1 = require("./entities/user.entity");
const kafka_controller_1 = require("./kafka.controller");
let KafkaMessagesController = (() => {
    let _classDecorators = [(0, common_1.Controller)()];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _instanceExtraInitializers = [];
    let _mathSumSyncKafkaMessage_decorators;
    let _mathSumSyncWithoutKey_decorators;
    let _mathSumSyncPlainObject_decorators;
    let _mathSumSyncArray_decorators;
    let _mathSumSyncString_decorators;
    let _mathSumSyncNumber_decorators;
    let _eventHandler_decorators;
    let _createUser_decorators;
    let _createBusiness_decorators;
    var KafkaMessagesController = _classThis = class {
        constructor() {
            this.logger = (__runInitializers(this, _instanceExtraInitializers), new common_1.Logger(KafkaMessagesController.name));
        }
        mathSumSyncKafkaMessage(data) {
            return (data.value.numbers || []).reduce((a, b) => a + b);
        }
        mathSumSyncWithoutKey(data) {
            return (data.value.numbers || []).reduce((a, b) => a + b);
        }
        mathSumSyncPlainObject(data) {
            return (data.value.numbers || []).reduce((a, b) => a + b);
        }
        mathSumSyncArray(data) {
            return (data.value || []).reduce((a, b) => a + b);
        }
        mathSumSyncString(data) {
            // this.logger.error(util.format('mathSumSyncString() data: %o', data));
            return (data.value.split(',') || [])
                .map(i => {
                return parseFloat(i);
            })
                .reduce((a, b) => a + b);
        }
        mathSumSyncNumber(data) {
            // this.logger.error(util.format('mathSumSyncNumber() data: %o', data));
            return (data.value.toString().split('') || [])
                .map(i => {
                return parseFloat(i);
            })
                .reduce((a, b) => a + b);
        }
        eventHandler(data) {
            kafka_controller_1.KafkaController.IS_NOTIFIED = data.value.notify;
        }
        // Complex data to send.
        async createUser(params) {
            return new user_entity_1.UserEntity(params.value.user);
        }
        async createBusiness(params) {
            return new business_entity_1.BusinessEntity(params.value.business);
        }
    };
    __setFunctionName(_classThis, "KafkaMessagesController");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _mathSumSyncKafkaMessage_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.kafka.message')];
        _mathSumSyncWithoutKey_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.without.key')];
        _mathSumSyncPlainObject_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.plain.object')];
        _mathSumSyncArray_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.array')];
        _mathSumSyncString_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.string')];
        _mathSumSyncNumber_decorators = [(0, microservices_1.MessagePattern)('math.sum.sync.number')];
        _eventHandler_decorators = [(0, microservices_1.EventPattern)('notify')];
        _createUser_decorators = [(0, microservices_1.MessagePattern)('user.create')];
        _createBusiness_decorators = [(0, microservices_1.MessagePattern)('business.create')];
        __esDecorate(_classThis, null, _mathSumSyncKafkaMessage_decorators, { kind: "method", name: "mathSumSyncKafkaMessage", static: false, private: false, access: { has: obj => "mathSumSyncKafkaMessage" in obj, get: obj => obj.mathSumSyncKafkaMessage }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _mathSumSyncWithoutKey_decorators, { kind: "method", name: "mathSumSyncWithoutKey", static: false, private: false, access: { has: obj => "mathSumSyncWithoutKey" in obj, get: obj => obj.mathSumSyncWithoutKey }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _mathSumSyncPlainObject_decorators, { kind: "method", name: "mathSumSyncPlainObject", static: false, private: false, access: { has: obj => "mathSumSyncPlainObject" in obj, get: obj => obj.mathSumSyncPlainObject }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _mathSumSyncArray_decorators, { kind: "method", name: "mathSumSyncArray", static: false, private: false, access: { has: obj => "mathSumSyncArray" in obj, get: obj => obj.mathSumSyncArray }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _mathSumSyncString_decorators, { kind: "method", name: "mathSumSyncString", static: false, private: false, access: { has: obj => "mathSumSyncString" in obj, get: obj => obj.mathSumSyncString }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _mathSumSyncNumber_decorators, { kind: "method", name: "mathSumSyncNumber", static: false, private: false, access: { has: obj => "mathSumSyncNumber" in obj, get: obj => obj.mathSumSyncNumber }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _eventHandler_decorators, { kind: "method", name: "eventHandler", static: false, private: false, access: { has: obj => "eventHandler" in obj, get: obj => obj.eventHandler }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createUser_decorators, { kind: "method", name: "createUser", static: false, private: false, access: { has: obj => "createUser" in obj, get: obj => obj.createUser }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(_classThis, null, _createBusiness_decorators, { kind: "method", name: "createBusiness", static: false, private: false, access: { has: obj => "createBusiness" in obj, get: obj => obj.createBusiness }, metadata: _metadata }, null, _instanceExtraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        KafkaMessagesController = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
    })();
    _classThis.IS_NOTIFIED = false;
    (() => {
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return KafkaMessagesController = _classThis;
})();
exports.KafkaMessagesController = KafkaMessagesController;
