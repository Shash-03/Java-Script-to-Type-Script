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
const chai_1 = require("chai");
const net_1 = require("net");
const sinon = __importStar(require("sinon"));
const tls_1 = require("tls");
const client_tcp_1 = require("../../client/client-tcp");
const tcp_events_1 = require("../../events/tcp.events");
describe('ClientTCP', () => {
    let client;
    let untypedClient;
    let socket;
    let createSocketStub;
    beforeEach(() => {
        client = new client_tcp_1.ClientTCP({});
        untypedClient = client;
        const onFakeCallback = (event, callback) => event !== 'error' && event !== 'close' && callback({});
        socket = {
            connect: sinon.stub(),
            on: sinon.stub().callsFake(onFakeCallback),
            netSocket: {
                addListener: sinon.stub().callsFake(onFakeCallback),
                removeListener: sinon.spy(),
                once: sinon.stub().callsFake(onFakeCallback),
            },
            sendMessage: sinon.spy(),
            end: sinon.spy(),
        };
        createSocketStub = sinon
            .stub(client, 'createSocket')
            .callsFake(() => socket);
    });
    afterEach(() => {
        createSocketStub.restore();
    });
    describe('publish', () => {
        let msg;
        beforeEach(() => {
            msg = { test: 3 };
            client['isConnected'] = true;
            client['socket'] = socket;
        });
        it('should send message', () => {
            client['publish'](msg, () => ({}));
        });
        describe('on dispose', () => {
            it('should remove listener from routing map', () => {
                client['publish'](msg, () => ({}))();
                (0, chai_1.expect)(client['routingMap'].size).to.be.eq(0);
            });
        });
        describe('on error', () => {
            it('should call callback', () => {
                const callback = sinon.spy();
                sinon.stub(client, 'assignPacketId').callsFake(() => {
                    throw new Error();
                });
                client['publish'](msg, callback);
                (0, chai_1.expect)(callback.called).to.be.true;
                (0, chai_1.expect)(callback.getCall(0).args[0].err).to.be.instanceof(Error);
            });
        });
    });
    describe('handleResponse', () => {
        let callback;
        const id = '1';
        describe('when disposed', () => {
            beforeEach(async () => {
                callback = sinon.spy();
                client['routingMap'].set(id, callback);
                await client.handleResponse({ id, isDisposed: true });
            });
            it('should emit disposed callback', () => {
                (0, chai_1.expect)(callback.called).to.be.true;
                (0, chai_1.expect)(callback.calledWith({
                    err: undefined,
                    response: undefined,
                    isDisposed: true,
                })).to.be.true;
            });
        });
        describe('when not disposed', () => {
            let buffer;
            beforeEach(async () => {
                buffer = { id, err: undefined, response: 'res' };
                callback = sinon.spy();
                client['routingMap'].set(id, callback);
                await client.handleResponse(buffer);
            });
            it('should not end server', () => {
                (0, chai_1.expect)(socket.end.called).to.be.false;
            });
            it('should call callback with error and response data', () => {
                (0, chai_1.expect)(callback.called).to.be.true;
                (0, chai_1.expect)(callback.calledWith({
                    err: buffer.err,
                    response: buffer.response,
                })).to.be.true;
            });
        });
    });
    describe('connect', () => {
        let registerConnectListenerSpy;
        let registerErrorListenerSpy;
        let registerCloseListenerSpy;
        let connect$Stub;
        beforeEach(async () => {
            registerConnectListenerSpy = sinon.spy(client, 'registerConnectListener');
            registerErrorListenerSpy = sinon.spy(client, 'registerErrorListener');
            registerCloseListenerSpy = sinon.spy(client, 'registerCloseListener');
        });
        afterEach(() => {
            registerConnectListenerSpy.restore();
            registerErrorListenerSpy.restore();
            registerCloseListenerSpy.restore;
        });
        describe('when is not connected', () => {
            beforeEach(async () => {
                client['isConnected'] = false;
                const source = {
                    subscribe: ({ complete }) => complete(),
                    pipe: () => source,
                };
                connect$Stub = sinon
                    .stub(client, 'connect$')
                    .callsFake(() => source);
                await client.connect();
            });
            afterEach(() => {
                connect$Stub.restore();
            });
            it('should call "registerConnectListener" once', async () => {
                (0, chai_1.expect)(registerConnectListenerSpy.called).to.be.true;
            });
            it('should call "registerErrorListener" once', async () => {
                (0, chai_1.expect)(registerErrorListenerSpy.called).to.be.true;
            });
            it('should call "registerCloseListener" once', async () => {
                (0, chai_1.expect)(registerCloseListenerSpy.called).to.be.true;
            });
            it('should call "createSocket" once', async () => {
                (0, chai_1.expect)(createSocketStub.called).to.be.true;
            });
            it('should call "connect$" once', async () => {
                (0, chai_1.expect)(connect$Stub.called).to.be.true;
            });
            it('should listen on messages', () => {
                (0, chai_1.expect)(socket.on.called).to.be.true;
            });
        });
        describe('when is connected', () => {
            beforeEach(() => {
                client['isConnected'] = true;
            });
            it('should not call "createSocket"', () => {
                (0, chai_1.expect)(createSocketStub.called).to.be.false;
            });
            it('should not call "bindEvents"', () => {
                (0, chai_1.expect)(registerConnectListenerSpy.called).to.be.false;
            });
        });
    });
    describe('close', () => {
        let routingMap;
        let callback;
        beforeEach(() => {
            routingMap = new Map();
            callback = sinon.spy();
            routingMap.set('some id', callback);
            untypedClient.socket = socket;
            untypedClient.routingMap = routingMap;
            client.close();
        });
        it('should end() socket', () => {
            (0, chai_1.expect)(socket.end.called).to.be.true;
        });
        it('should set "socket" to null', () => {
            (0, chai_1.expect)(untypedClient.socket).to.be.null;
        });
        it('should clear out the routing map', () => {
            (0, chai_1.expect)(untypedClient.routingMap.size).to.be.eq(0);
        });
        it('should call callbacks', () => {
            (0, chai_1.expect)(callback.calledWith({
                err: sinon.match({ message: 'Connection closed' }),
            })).to.be.true;
        });
    });
    describe('registerErrorListener', () => {
        it('should bind error event handler', () => {
            const callback = sinon.stub().callsFake((_, fn) => fn({ code: 'test' }));
            const emitter = {
                on: callback,
            };
            client.registerErrorListener(emitter);
            (0, chai_1.expect)(callback.getCall(0).args[0]).to.be.eql(tcp_events_1.TcpEventsMap.ERROR);
        });
    });
    describe('registerCloseListener', () => {
        it('should bind close event handler', () => {
            const callback = sinon.stub().callsFake((_, fn) => fn({ code: 'test' }));
            const emitter = {
                on: callback,
            };
            client.registerCloseListener(emitter);
            (0, chai_1.expect)(callback.getCall(0).args[0]).to.be.eql(tcp_events_1.TcpEventsMap.CLOSE);
        });
    });
    describe('registerConnectListener', () => {
        it('should bind connect event handler', () => {
            const callback = sinon.stub().callsFake((_, fn) => fn({ code: 'test' }));
            const emitter = {
                on: callback,
            };
            client.registerConnectListener(emitter);
            (0, chai_1.expect)(callback.getCall(0).args[0]).to.be.eql(tcp_events_1.TcpEventsMap.CONNECT);
        });
    });
    describe('dispatchEvent', () => {
        const msg = { pattern: 'pattern', data: 'data' };
        let sendMessageStub, internalSocket;
        beforeEach(() => {
            sendMessageStub = sinon.stub();
            internalSocket = {
                sendMessage: sendMessageStub,
            };
            untypedClient.socket = internalSocket;
        });
        it('should publish packet', async () => {
            await client['dispatchEvent'](msg);
            (0, chai_1.expect)(sendMessageStub.called).to.be.true;
        });
    });
    describe('tls', () => {
        it('should upgrade to TLS', () => {
            const client = new client_tcp_1.ClientTCP({ tlsOptions: {} });
            const jsonSocket = client.createSocket();
            (0, chai_1.expect)(jsonSocket.socket).instanceOf(tls_1.TLSSocket);
        });
        it('should not upgrade to TLS, if not requested', () => {
            const jsonSocket = new client_tcp_1.ClientTCP({}).createSocket();
            (0, chai_1.expect)(jsonSocket.socket).instanceOf(net_1.Socket);
        });
    });
});
