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
const core_1 = require("@nestjs/core");
const application_config_1 = require("@nestjs/core/application-config");
const chai_1 = require("chai");
const rxjs_1 = require("rxjs");
const sinon = __importStar(require("sinon"));
const graph_inspector_1 = require("../../core/inspector/graph-inspector");
const metadata_scanner_1 = require("../../core/metadata-scanner");
const ws_adapter_1 = require("../adapters/ws-adapter");
const constants_1 = require("../constants");
const ws_context_creator_1 = require("../context/ws-context-creator");
const socket_gateway_decorator_1 = require("../decorators/socket-gateway.decorator");
const invalid_socket_port_exception_1 = require("../errors/invalid-socket-port.exception");
const gateway_metadata_explorer_1 = require("../gateway-metadata-explorer");
const socket_server_provider_1 = require("../socket-server-provider");
const web_sockets_controller_1 = require("../web-sockets-controller");
class NoopAdapter extends ws_adapter_1.AbstractWsAdapter {
    create(port, options) { }
    bindMessageHandlers(client, handlers, transform) {
        handlers.forEach(({ message, callback }) => {
            const source$ = (0, rxjs_1.fromEvent)(client, message);
            source$.subscribe(data => null);
        });
    }
}
describe('WebSocketsController', () => {
    let instance;
    let untypedInstance;
    let provider, graphInspector, config, mockProvider;
    const messageHandlerCallback = () => Promise.resolve();
    const port = 90, namespace = '/';
    let Test = (() => {
        let _classDecorators = [(0, socket_gateway_decorator_1.WebSocketGateway)(port, { namespace })];
        let _classDescriptor;
        let _classExtraInitializers = [];
        let _classThis;
        var Test = _classThis = class {
        };
        __setFunctionName(_classThis, "Test");
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
            __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
            Test = _classThis = _classDescriptor.value;
            if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
            __runInitializers(_classThis, _classExtraInitializers);
        })();
        return Test = _classThis;
    })();
    beforeEach(() => {
        config = new application_config_1.ApplicationConfig(new NoopAdapter());
        provider = new socket_server_provider_1.SocketServerProvider(null, config);
        graphInspector = new graph_inspector_1.GraphInspector(new core_1.NestContainer());
        mockProvider = sinon.mock(provider);
        const contextCreator = sinon.createStubInstance(ws_context_creator_1.WsContextCreator);
        contextCreator.create.returns(messageHandlerCallback);
        instance = new web_sockets_controller_1.WebSocketsController(provider, config, contextCreator, graphInspector);
        untypedInstance = instance;
    });
    describe('connectGatewayToServer', () => {
        let subscribeToServerEvents;
        let InvalidGateway = (() => {
            let _classDecorators = [(0, socket_gateway_decorator_1.WebSocketGateway)('test')];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var InvalidGateway = _classThis = class {
            };
            __setFunctionName(_classThis, "InvalidGateway");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                InvalidGateway = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return InvalidGateway = _classThis;
        })();
        let DefaultGateway = (() => {
            let _classDecorators = [(0, socket_gateway_decorator_1.WebSocketGateway)()];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var DefaultGateway = _classThis = class {
            };
            __setFunctionName(_classThis, "DefaultGateway");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                DefaultGateway = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return DefaultGateway = _classThis;
        })();
        beforeEach(() => {
            subscribeToServerEvents = sinon.spy();
            untypedInstance.subscribeToServerEvents = subscribeToServerEvents;
        });
        it('should throw "InvalidSocketPortException" when port is not a number', () => {
            Reflect.defineMetadata(constants_1.PORT_METADATA, 'test', InvalidGateway);
            (0, chai_1.expect)(() => instance.connectGatewayToServer(new InvalidGateway(), InvalidGateway, 'moduleKey', 'instanceWrapperId')).throws(invalid_socket_port_exception_1.InvalidSocketPortException);
        });
        it('should call "subscribeToServerEvents" with default values when metadata is empty', () => {
            const gateway = new DefaultGateway();
            instance.connectGatewayToServer(gateway, DefaultGateway, 'moduleKey', 'instanceWrapperId');
            (0, chai_1.expect)(subscribeToServerEvents.calledWith(gateway, {}, 0, 'moduleKey')).to
                .be.true;
        });
        it('should call "subscribeToServerEvents" when metadata is valid', () => {
            const gateway = new Test();
            instance.connectGatewayToServer(gateway, Test, 'moduleKey', 'instanceWrapperId');
            (0, chai_1.expect)(subscribeToServerEvents.calledWith(gateway, { namespace }, port, 'moduleKey')).to.be.true;
        });
    });
    describe('subscribeToServerEvents', () => {
        let explorer, mockExplorer, gateway, handlers, server, assignServerToProperties, subscribeEvents;
        const handlerCallback = () => { };
        beforeEach(() => {
            gateway = new Test();
            explorer = new gateway_metadata_explorer_1.GatewayMetadataExplorer(new metadata_scanner_1.MetadataScanner());
            mockExplorer = sinon.mock(explorer);
            untypedInstance.metadataExplorer = explorer;
            handlers = [
                {
                    message: 'message',
                    methodName: 'methodName',
                    callback: handlerCallback,
                    isAckHandledManually: false,
                },
            ];
            server = { server: 'test' };
            mockExplorer.expects('explore').returns(handlers);
            mockProvider.expects('scanForSocketServer').returns(server);
            assignServerToProperties = sinon.spy();
            subscribeEvents = sinon.spy();
            instance['assignServerToProperties'] = assignServerToProperties;
            instance['subscribeEvents'] = subscribeEvents;
        });
        it('should call "assignServerToProperties" with expected arguments', () => {
            instance.subscribeToServerEvents(gateway, { namespace }, port, 'moduleKey', 'instanceWrapperId');
            (0, chai_1.expect)(assignServerToProperties.calledWith(gateway, server.server)).to.be
                .true;
        });
        it('should call "subscribeEvents" with expected arguments', () => {
            instance.subscribeToServerEvents(gateway, { namespace }, port, 'moduleKey', 'instanceWrapperId');
            (0, chai_1.expect)(subscribeEvents.firstCall.args[0]).to.be.equal(gateway);
            (0, chai_1.expect)(subscribeEvents.firstCall.args[2]).to.be.equal(server);
            (0, chai_1.expect)(subscribeEvents.firstCall.args[1]).to.be.eql([
                {
                    message: 'message',
                    methodName: 'methodName',
                    callback: messageHandlerCallback,
                    isAckHandledManually: false,
                },
            ]);
        });
    });
    describe('inspectEntrypointDefinitions', () => {
        it('should inspect & insert corresponding entrypoint definitions', () => {
            class GatewayHostCls {
            }
            const port = 80;
            const instanceWrapperId = '1234';
            const messageHandlers = [
                {
                    methodName: 'findOne',
                    message: 'find',
                    callback: null,
                    isAckHandledManually: false,
                },
                {
                    methodName: 'create',
                    message: 'insert',
                    callback: null,
                    isAckHandledManually: false,
                },
            ];
            const insertEntrypointDefinitionSpy = sinon.spy(graphInspector, 'insertEntrypointDefinition');
            instance.inspectEntrypointDefinitions(new GatewayHostCls(), port, messageHandlers, instanceWrapperId);
            (0, chai_1.expect)(insertEntrypointDefinitionSpy.calledTwice).to.be.true;
            (0, chai_1.expect)(insertEntrypointDefinitionSpy.calledWith({
                type: 'websocket',
                methodName: messageHandlers[0].methodName,
                className: GatewayHostCls.name,
                classNodeId: instanceWrapperId,
                metadata: {
                    port,
                    key: messageHandlers[0].message,
                    message: messageHandlers[0].message,
                },
            })).to.be.true;
            (0, chai_1.expect)(insertEntrypointDefinitionSpy.calledWith({
                type: 'websocket',
                methodName: messageHandlers[1].methodName,
                className: GatewayHostCls.name,
                classNodeId: instanceWrapperId,
                metadata: {
                    port,
                    key: messageHandlers[1].message,
                    message: messageHandlers[1].message,
                },
            })).to.be.true;
        });
    });
    describe('subscribeEvents', () => {
        const gateway = new Test();
        let handlers;
        let server, subscribeConnectionEvent, subscribeDisconnectEvent, nextSpy, onSpy, subscribeInitEvent, getConnectionHandler;
        beforeEach(() => {
            nextSpy = sinon.spy();
            onSpy = sinon.spy();
            subscribeInitEvent = sinon.spy();
            getConnectionHandler = sinon.spy();
            subscribeConnectionEvent = sinon.spy();
            subscribeDisconnectEvent = sinon.spy();
            handlers = ['test'];
            server = {
                server: {
                    on: onSpy,
                },
                init: {
                    next: nextSpy,
                },
                disconnect: {},
                connection: {},
            };
            untypedInstance.subscribeInitEvent = subscribeInitEvent;
            untypedInstance.getConnectionHandler = getConnectionHandler;
            untypedInstance.subscribeConnectionEvent = subscribeConnectionEvent;
            untypedInstance.subscribeDisconnectEvent = subscribeDisconnectEvent;
        });
        it('should call "subscribeConnectionEvent" with expected arguments', () => {
            instance.subscribeEvents(gateway, handlers, server);
            (0, chai_1.expect)(subscribeConnectionEvent.calledWith(gateway, server.connection)).to
                .be.true;
        });
        it('should call "subscribeDisconnectEvent" with expected arguments', () => {
            instance.subscribeEvents(gateway, handlers, server);
            (0, chai_1.expect)(subscribeDisconnectEvent.calledWith(gateway, server.disconnect)).to
                .be.true;
        });
        it('should call "subscribeInitEvent" with expected arguments', () => {
            instance.subscribeEvents(gateway, handlers, server);
            (0, chai_1.expect)(subscribeInitEvent.calledWith(gateway, server.init)).to.be.true;
        });
        it('should bind connection handler to server', () => {
            instance.subscribeEvents(gateway, handlers, server);
            (0, chai_1.expect)(onSpy.calledWith('connection', getConnectionHandler())).to.be.true;
        });
        it('should call "getConnectionHandler" with expected arguments', () => {
            instance.subscribeEvents(gateway, handlers, server);
            (0, chai_1.expect)(getConnectionHandler.calledWith(instance, gateway, handlers, server.disconnect, server.connection)).to.be.true;
        });
    });
    describe('getConnectionHandler', () => {
        const gateway = new Test();
        let handlers, fn;
        let connection, client, nextSpy, onSpy, subscribeMessages, subscribeDisconnectEvent, subscribeConnectionEvent;
        beforeEach(() => {
            nextSpy = sinon.spy();
            onSpy = sinon.spy();
            subscribeMessages = sinon.spy();
            subscribeDisconnectEvent = sinon.spy();
            subscribeConnectionEvent = sinon.spy();
            handlers = ['test'];
            connection = {
                next: nextSpy,
            };
            client = {
                on: onSpy,
            };
            untypedInstance.subscribeDisconnectEvent = subscribeDisconnectEvent;
            untypedInstance.subscribeConnectionEvent = subscribeConnectionEvent;
            untypedInstance.subscribeMessages = subscribeMessages;
            fn = instance.getConnectionHandler(instance, gateway, handlers, null, connection);
            fn(client);
        });
        it('should return function', () => {
            (0, chai_1.expect)(instance.getConnectionHandler(null, null, null, null, null)).to.be.a('function');
        });
        it('should call "next" method of connection object with expected argument', () => {
            (0, chai_1.expect)(nextSpy.calledWith([client])).to.be.true;
        });
        it('should call "subscribeMessages" with expected arguments', () => {
            (0, chai_1.expect)(subscribeMessages.calledWith(handlers, client, gateway)).to.be
                .true;
        });
        it('should call "on" method of client object with expected arguments', () => {
            (0, chai_1.expect)(onSpy.called).to.be.true;
        });
    });
    describe('subscribeInitEvent', () => {
        const gateway = new Test();
        let event, subscribe;
        beforeEach(() => {
            subscribe = sinon.spy();
            event = { subscribe, pipe: sinon.stub().returnsThis() };
        });
        it('should not call subscribe method when "afterInit" method not exists', () => {
            instance.subscribeInitEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.false;
        });
        it('should call subscribe method of event object with expected arguments when "afterInit" exists', () => {
            gateway.afterInit = () => { };
            instance.subscribeInitEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.true;
        });
    });
    describe('subscribeConnectionEvent', () => {
        const gateway = new Test();
        let event, subscribe;
        beforeEach(() => {
            subscribe = sinon.spy();
            event = { subscribe, pipe: sinon.stub().returnsThis() };
        });
        it('should not call subscribe method when "handleConnection" method not exists', () => {
            instance.subscribeConnectionEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.false;
        });
        it('should call subscribe method of event object with expected arguments when "handleConnection" exists', () => {
            gateway.handleConnection = () => { };
            instance.subscribeConnectionEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.true;
        });
    });
    describe('subscribeDisconnectEvent', () => {
        const gateway = new Test();
        let event, subscribe;
        beforeEach(() => {
            subscribe = sinon.spy();
            event = { subscribe, pipe: sinon.stub().returnsThis() };
        });
        it('should not call subscribe method when "handleDisconnect" method not exists', () => {
            instance.subscribeDisconnectEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.false;
        });
        it('should call subscribe method of event object with expected arguments when "handleDisconnect" exists', () => {
            gateway.handleDisconnect = () => { };
            instance.subscribeDisconnectEvent(gateway, event);
            (0, chai_1.expect)(subscribe.called).to.be.true;
        });
    });
    describe('subscribeMessages', () => {
        const gateway = new Test();
        let client, handlers, onSpy;
        beforeEach(() => {
            onSpy = sinon.spy();
            client = { on: onSpy, off: onSpy };
            handlers = [
                {
                    message: 'test',
                    callback: { bind: () => 'testCallback' },
                    isAckHandledManually: true,
                },
                {
                    message: 'test2',
                    callback: { bind: () => 'testCallback2' },
                    isAckHandledManually: false,
                },
            ];
        });
        it('should bind each handler to client', () => {
            instance.subscribeMessages(handlers, client, gateway);
            (0, chai_1.expect)(onSpy.calledTwice).to.be.true;
        });
        it('should pass "isAckHandledManually" flag to the adapter', () => {
            const adapter = config.getIoAdapter();
            const bindMessageHandlersSpy = sinon.spy(adapter, 'bindMessageHandlers');
            instance.subscribeMessages(handlers, client, gateway);
            const handlersPassedToAdapter = bindMessageHandlersSpy.firstCall.args[1];
            (0, chai_1.expect)(handlersPassedToAdapter[0].message).to.equal(handlers[0].message);
            (0, chai_1.expect)(handlersPassedToAdapter[0].isAckHandledManually).to.equal(handlers[0].isAckHandledManually);
            (0, chai_1.expect)(handlersPassedToAdapter[1].message).to.equal(handlers[1].message);
            (0, chai_1.expect)(handlersPassedToAdapter[1].isAckHandledManually).to.equal(handlers[1].isAckHandledManually);
        });
    });
    describe('pickResult', () => {
        describe('when deferredResult contains value which', () => {
            describe('is a Promise', () => {
                it('should return Promise<Observable>', async () => {
                    const value = 100;
                    (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(await instance.pickResult(Promise.resolve(Promise.resolve(value))))).to.be.eq(value);
                });
            });
            describe('is an Observable', () => {
                it('should return Promise<Observable>', async () => {
                    const value = 100;
                    (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(await instance.pickResult(Promise.resolve((0, rxjs_1.of)(value))))).to.be.eq(value);
                });
            });
            describe('is an object that has the method `subscribe`', () => {
                it('should return Promise<Observable>', async () => {
                    const value = { subscribe() { } };
                    (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(await instance.pickResult(Promise.resolve(value)))).to.equal(value);
                });
            });
            describe('is an ordinary value', () => {
                it('should return Promise<Observable>', async () => {
                    const value = 100;
                    (0, chai_1.expect)(await (0, rxjs_1.lastValueFrom)(await instance.pickResult(Promise.resolve(value)))).to.be.eq(value);
                });
            });
        });
    });
});
