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
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const metadata_scanner_1 = require("../../core/metadata-scanner");
const gateway_server_decorator_1 = require("../decorators/gateway-server.decorator");
const socket_gateway_decorator_1 = require("../decorators/socket-gateway.decorator");
const subscribe_message_decorator_1 = require("../decorators/subscribe-message.decorator");
const gateway_metadata_explorer_1 = require("../gateway-metadata-explorer");
describe('GatewayMetadataExplorer', () => {
    const message = 'test';
    const secMessage = 'test2';
    const ackMessage = 'ack-test';
    let Test = (() => {
        let _classDecorators = [(0, socket_gateway_decorator_1.WebSocketGateway)()];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        let _instanceExtraInitializers = [];
        let _server_decorators;
        let _server_initializers = [];
        let _server_extraInitializers = [];
        let _anotherServer_decorators;
        let _anotherServer_initializers = [];
        let _anotherServer_extraInitializers = [];
        let _test_decorators;
        let _testSec_decorators;
        let _testWithAck_decorators;
        var Test = _classThis = class {
            get testGet() {
                return 0;
            }
            set testSet(val) { }
            constructor() {
                this.server = (__runInitializers(this, _instanceExtraInitializers), __runInitializers(this, _server_initializers, void 0));
                this.anotherServer = (__runInitializers(this, _server_extraInitializers), __runInitializers(this, _anotherServer_initializers, void 0));
                __runInitializers(this, _anotherServer_extraInitializers);
            }
            test() { }
            testSec() { }
            testWithAck(ack) { }
            noMessage() { }
        };
        __setFunctionName(_classThis, "Test");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            _server_decorators = [(0, gateway_server_decorator_1.WebSocketServer)()];
            _anotherServer_decorators = [(0, gateway_server_decorator_1.WebSocketServer)()];
            _test_decorators = [(0, subscribe_message_decorator_1.SubscribeMessage)(message)];
            _testSec_decorators = [(0, subscribe_message_decorator_1.SubscribeMessage)(secMessage)];
            _testWithAck_decorators = [(0, subscribe_message_decorator_1.SubscribeMessage)(ackMessage)];
            __esDecorate(_classThis, null, _test_decorators, { kind: "method", name: "test", static: false, private: false, access: { has: obj => "test" in obj, get: obj => obj.test }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _testSec_decorators, { kind: "method", name: "testSec", static: false, private: false, access: { has: obj => "testSec" in obj, get: obj => obj.testSec }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_classThis, null, _testWithAck_decorators, { kind: "method", name: "testWithAck", static: false, private: false, access: { has: obj => "testWithAck" in obj, get: obj => obj.testWithAck }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(null, null, _server_decorators, { kind: "field", name: "server", static: false, private: false, access: { has: obj => "server" in obj, get: obj => obj.server, set: (obj, value) => { obj.server = value; } }, metadata: _metadata }, _server_initializers, _server_extraInitializers);
            __esDecorate(null, null, _anotherServer_decorators, { kind: "field", name: "anotherServer", static: false, private: false, access: { has: obj => "anotherServer" in obj, get: obj => obj.anotherServer, set: (obj, value) => { obj.anotherServer = value; } }, metadata: _metadata }, _anotherServer_initializers, _anotherServer_extraInitializers);
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            Test = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return Test = _classThis;
    })();
    let instance;
    let scanner;
    beforeEach(() => {
        scanner = new metadata_scanner_1.MetadataScanner();
        instance = new gateway_metadata_explorer_1.GatewayMetadataExplorer(scanner);
    });
    describe('explore', () => {
        let getAllMethodNames;
        beforeEach(() => {
            getAllMethodNames = sinon.spy(scanner, 'getAllMethodNames');
        });
        it(`should call "scanFromPrototype" with expected arguments`, () => {
            const obj = new Test();
            instance.explore(obj);
            const [argProto] = getAllMethodNames.getCall(0).args;
            (0, chai_1.expect)(argProto).to.be.eql(Object.getPrototypeOf(obj));
        });
    });
    describe('exploreMethodMetadata', () => {
        let test;
        beforeEach(() => {
            test = new Test();
        });
        it(`should return null when "isMessageMapping" metadata is undefined`, () => {
            const metadata = instance.exploreMethodMetadata(test, 'noMessage');
            (0, chai_1.expect)(metadata).to.eq(null);
        });
        it(`should return message mapping properties when "isMessageMapping" metadata is not undefined`, () => {
            const metadata = instance.exploreMethodMetadata(test, 'test');
            (0, chai_1.expect)(metadata).to.have.keys([
                'callback',
                'message',
                'methodName',
                'isAckHandledManually',
            ]);
            (0, chai_1.expect)(metadata.message).to.eql(message);
        });
        it('should set "isAckHandledManually" property to true when @Ack decorator is used', () => {
            const metadata = instance.exploreMethodMetadata(test, 'testWithAck');
            (0, chai_1.expect)(metadata.isAckHandledManually).to.be.true;
        });
        it('should set "isAckHandledManually" property to false when @Ack decorator is not used', () => {
            const metadata = instance.exploreMethodMetadata(test, 'test');
            (0, chai_1.expect)(metadata.isAckHandledManually).to.be.false;
        });
    });
    describe('scanForServerHooks', () => {
        it(`should return properties with @Client decorator`, () => {
            const obj = new Test();
            const servers = [...instance.scanForServerHooks(obj)];
            (0, chai_1.expect)(servers).to.have.length(2);
            (0, chai_1.expect)(servers).to.deep.eq(['server', 'anotherServer']);
        });
    });
});
