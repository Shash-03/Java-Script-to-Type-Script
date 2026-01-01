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
const events_1 = require("events");
const rxjs_1 = require("rxjs");
const sinon = __importStar(require("sinon"));
const client_rmq_1 = require("../../client/client-rmq");
const record_builders_1 = require("../../record-builders");
describe('ClientRMQ', function () {
    this.retries(10);
    let client;
    let untypedClient;
    describe('connect', () => {
        let createClientStub;
        let registerErrorListenerSpy;
        let connect$Stub;
        beforeEach(async () => {
            client = new client_rmq_1.ClientRMQ({});
            untypedClient = client;
            createClientStub = sinon.stub(client, 'createClient').callsFake(() => ({
                addListener: () => ({}),
                removeListener: () => ({}),
            }));
            registerErrorListenerSpy = sinon.spy(client, 'registerErrorListener');
            connect$Stub = sinon.stub(client, 'connect$').callsFake(() => ({
                subscribe: resolve => resolve(),
                toPromise() {
                    return this;
                },
                pipe() {
                    return this;
                },
            }));
            sinon
                .stub(client, 'mergeDisconnectEvent')
                .callsFake((_, source) => source);
        });
        describe('when is not connected', () => {
            beforeEach(async () => {
                try {
                    client['client'] = null;
                    await client.connect();
                }
                catch {
                    // Ignore
                }
            });
            it('should call "registerErrorListener" once', async () => {
                (0, chai_1.expect)(registerErrorListenerSpy.called).to.be.true;
            });
            it('should call "createClient" once', async () => {
                (0, chai_1.expect)(createClientStub.called).to.be.true;
            });
            it('should call "connect$" once', async () => {
                (0, chai_1.expect)(connect$Stub.called).to.be.true;
            });
        });
        describe('when is connected', () => {
            beforeEach(() => {
                client['client'] = { test: true };
                client['channel'] = { test: true };
            });
            it('should not call "createClient"', () => {
                (0, chai_1.expect)(createClientStub.called).to.be.false;
            });
            it('should not call "registerErrorListener"', () => {
                (0, chai_1.expect)(registerErrorListenerSpy.called).to.be.false;
            });
            it('should not call "connect$"', () => {
                (0, chai_1.expect)(connect$Stub.called).to.be.false;
            });
        });
    });
    describe('createChannel', () => {
        let createChannelStub;
        let setupChannelStub;
        beforeEach(() => {
            setupChannelStub = sinon
                .stub(client, 'setupChannel')
                .callsFake((_, done) => done());
            createChannelStub = sinon.stub().callsFake(({ setup }) => setup());
            client['client'] = { createChannel: createChannelStub };
        });
        afterEach(() => {
            setupChannelStub.restore();
        });
        it('should call "createChannel" method of the client instance', async () => {
            await client.createChannel();
            (0, chai_1.expect)(createChannelStub.called).to.be.true;
        });
        it('should call "setupChannel" method of the client instance', async () => {
            await client.createChannel();
            (0, chai_1.expect)(setupChannelStub.called).to.be.true;
        });
    });
    describe('consumeChannel', () => {
        let consumeStub;
        const channel = {};
        beforeEach(() => {
            client['responseEmitter'] = new events_1.EventEmitter();
            consumeStub = sinon
                .stub()
                .callsFake((_, done) => done({ properties: { correlationId: 1 } }));
            channel.consume = consumeStub;
        });
        it('should call "consume" method of the channel instance', async () => {
            await client.consumeChannel(channel);
            (0, chai_1.expect)(consumeStub.called).to.be.true;
        });
    });
    describe('setupChannel', () => {
        const queue = 'test';
        const exchange = 'test.exchange';
        const queueOptions = {};
        const isGlobalPrefetchCount = true;
        const prefetchCount = 10;
        let consumeStub;
        let channel = {};
        beforeEach(() => {
            client['queue'] = queue;
            client['queueOptions'] = queueOptions;
            untypedClient['options'] = { isGlobalPrefetchCount, prefetchCount };
            channel = {
                assertQueue: sinon.spy(() => ({})),
                prefetch: sinon.spy(),
                bindQueue: sinon.spy(),
                assertExchange: sinon.spy(),
            };
            consumeStub = sinon.stub(client, 'consumeChannel').callsFake(() => null);
        });
        afterEach(() => {
            consumeStub.restore();
        });
        it('should call "assertQueue" with queue and queue options when noAssert is false', async () => {
            client['noAssert'] = false;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.assertQueue.calledWith(queue, queueOptions)).to.be.true;
        });
        it('should not call "assertQueue" when noAssert is true', async () => {
            client['noAssert'] = true;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.assertQueue.called).not.to.be.true;
        });
        it('should not call "assertQueue" when exchangeType is fanout', async () => {
            untypedClient['options']['exchangeType'] = 'fanout';
            untypedClient['options']['exchange'] = exchange;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.assertQueue.called).not.to.be.true;
        });
        it('should not call "assertQueue" when wildcards is true', async () => {
            untypedClient['options']['wildcards'] = true;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.assertQueue.called).not.to.be.true;
        });
        it('should not call "bindQueue" when exchangeType is fanout', async () => {
            untypedClient['options']['exchangeType'] = 'fanout';
            untypedClient['options']['exchange'] = exchange;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.bindQueue.called).not.to.be.true;
        });
        it('should not call "bindQueue" when wildcards is true', async () => {
            untypedClient['options']['wildcards'] = true;
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.bindQueue.called).not.to.be.true;
        });
        it('should call "prefetch" with prefetchCount and "isGlobalPrefetchCount"', async () => {
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(channel.prefetch.calledWith(prefetchCount, isGlobalPrefetchCount))
                .to.be.true;
        });
        it('should call "consumeChannel" method', async () => {
            await client.setupChannel(channel, () => null);
            (0, chai_1.expect)(consumeStub.called).to.be.true;
        });
        it('should call "resolve" function', async () => {
            const resolve = sinon.spy();
            await client.setupChannel(channel, resolve);
            (0, chai_1.expect)(resolve.called).to.be.true;
        });
    });
    describe('mergeDisconnectEvent', () => {
        it('should merge disconnect event', () => {
            const error = new Error();
            const instance = {
                on: (ev, callback) => callback(error),
                off: () => ({}),
            };
            client
                .mergeDisconnectEvent(instance, rxjs_1.EMPTY)
                .subscribe({ error: (err) => (0, chai_1.expect)(err).to.be.eql(error) });
        });
    });
    describe('publish', () => {
        const pattern = 'test';
        const exchange = 'test.exchange';
        let msg;
        let connectSpy, sendToQueueStub, publishStub, eventSpy;
        beforeEach(() => {
            client = new client_rmq_1.ClientRMQ({});
            untypedClient = client;
            msg = { pattern, data: 'data' };
            connectSpy = sinon.spy(client, 'connect');
            eventSpy = sinon.spy();
            sendToQueueStub = sinon.stub().callsFake(() => ({ catch: sinon.spy() }));
            publishStub = sinon.stub().callsFake(() => ({ catch: sinon.spy() }));
            client['channel'] = {
                sendToQueue: sendToQueueStub,
                publish: publishStub,
            };
            client['responseEmitter'] = new events_1.EventEmitter();
            client['responseEmitter'].on(pattern, eventSpy);
        });
        afterEach(() => {
            connectSpy.restore();
        });
        it('should send message to a proper queue', () => {
            client['publish'](msg, () => {
                (0, chai_1.expect)(sendToQueueStub.called).to.be.true;
                (0, chai_1.expect)(sendToQueueStub.getCall(0).args[0]).to.be.eql(client['queue']);
            });
        });
        it('should send message to exchange when exchangeType is fanout', async () => {
            untypedClient['options']['exchangeType'] = 'fanout';
            untypedClient['options']['exchange'] = exchange;
            client['publish'](msg, () => {
                (0, chai_1.expect)(publishStub.called).to.be.true;
                (0, chai_1.expect)(publishStub.getCall(0).args[0]).to.be.eql(exchange);
            });
        });
        it('should send buffer from stringified message', () => {
            client['publish'](msg, () => {
                (0, chai_1.expect)(sendToQueueStub.called).to.be.true;
                (0, chai_1.expect)(sendToQueueStub.getCall(1).args[1]).to.be.eql(Buffer.from(JSON.stringify(msg)));
            });
        });
        describe('dispose callback', () => {
            let unsubscribeSpy, subscription;
            beforeEach(async () => {
                unsubscribeSpy = sinon.spy();
                client['responseEmitter'] = {
                    removeListener: unsubscribeSpy,
                    on: sinon.spy(),
                };
                subscription = client['publish'](msg, sinon.spy());
                subscription();
            });
            it('should unsubscribe', () => {
                (0, chai_1.expect)(unsubscribeSpy.called).to.be.true;
            });
        });
        describe('headers', () => {
            it('should not generate headers if none are configured', () => {
                client['publish'](msg, () => {
                    (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.be.undefined;
                });
            });
            it('should send packet headers', () => {
                const requestHeaders = { '1': '123' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                client['publish'](msg, () => {
                    (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql(requestHeaders);
                });
            });
            it('should combine packet and static headers', () => {
                const staticHeaders = { 'client-id': 'some-client-id' };
                untypedClient.options.headers = staticHeaders;
                const requestHeaders = { '1': '123' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                client['publish'](msg, () => {
                    (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql({
                        ...staticHeaders,
                        ...requestHeaders,
                    });
                });
            });
            it('should prefer packet headers over static headers', () => {
                const staticHeaders = { 'client-id': 'some-client-id' };
                untypedClient.options.headers = staticHeaders;
                const requestHeaders = { 'client-id': 'override-client-id' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                client['publish'](msg, () => {
                    (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql(requestHeaders);
                });
            });
        });
    });
    describe('handleMessage', () => {
        describe('when error', () => {
            let callback;
            beforeEach(() => {
                callback = sinon.spy();
            });
            it('should call callback with correct object', async () => {
                const packet = {
                    err: true,
                    response: 'test',
                    isDisposed: false,
                };
                await client.handleMessage(packet, callback);
                (0, chai_1.expect)(callback.calledWith({
                    err: packet.err,
                    response: 'test',
                    isDisposed: true,
                })).to.be.true;
            });
        });
        describe('when disposed', () => {
            let callback;
            beforeEach(() => {
                callback = sinon.spy();
            });
            it('should call callback with correct object', async () => {
                const packet = {
                    response: 'test',
                    isDisposed: true,
                };
                await client.handleMessage(packet, callback);
                (0, chai_1.expect)(callback.calledWith({
                    err: undefined,
                    response: 'test',
                    isDisposed: true,
                })).to.be.true;
            });
        });
        describe('when response', () => {
            let callback;
            beforeEach(() => {
                callback = sinon.spy();
            });
            it('should call callback with correct object', async () => {
                const packet = {
                    response: 'test',
                    isDisposed: false,
                };
                await client.handleMessage(packet, callback);
                (0, chai_1.expect)(callback.calledWith({
                    err: undefined,
                    response: packet.response,
                })).to.be.true;
            });
        });
    });
    describe('close', () => {
        let channelCloseSpy;
        let clientCloseSpy;
        beforeEach(() => {
            channelCloseSpy = sinon.spy();
            clientCloseSpy = sinon.spy();
            untypedClient.channel = { close: channelCloseSpy };
            untypedClient.client = { close: clientCloseSpy };
        });
        it('should close channel when it is not null', async () => {
            await client.close();
            (0, chai_1.expect)(channelCloseSpy.called).to.be.true;
        });
        it('should close client when it is not null', async () => {
            await client.close();
            (0, chai_1.expect)(clientCloseSpy.called).to.be.true;
        });
    });
    describe('dispatchEvent', () => {
        let msg;
        const exchange = 'test.exchange';
        let sendToQueueStub, publishStub, channel;
        beforeEach(() => {
            client = new client_rmq_1.ClientRMQ({});
            untypedClient = client;
            msg = { pattern: 'pattern', data: 'data' };
            sendToQueueStub = sinon.stub();
            publishStub = sinon.stub();
            channel = {
                sendToQueue: sendToQueueStub,
                publish: publishStub,
            };
            untypedClient.channel = channel;
        });
        it('should publish packet', async () => {
            sendToQueueStub.callsFake((a, b, c, d) => d());
            await client['dispatchEvent'](msg);
            (0, chai_1.expect)(sendToQueueStub.called).to.be.true;
        });
        it('should publish packet to exchange when exchangeType is fanout', async () => {
            untypedClient['options']['exchangeType'] = 'fanout';
            untypedClient['options']['exchange'] = exchange;
            publishStub.callsFake((a, b, c, d, f) => f());
            await client['dispatchEvent'](msg);
            (0, chai_1.expect)(publishStub.called).to.be.true;
            (0, chai_1.expect)(publishStub.getCall(0).args[0]).to.be.eql(exchange);
        });
        it('should throw error', async () => {
            sendToQueueStub.callsFake((a, b, c, d) => d(new Error()));
            client['dispatchEvent'](msg).catch(err => (0, chai_1.expect)(err).to.be.instanceOf(Error));
        });
        describe('headers', () => {
            it('should not generate headers if none are configured', async () => {
                sendToQueueStub.callsFake((a, b, c, d) => d());
                await client['dispatchEvent'](msg);
                (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.be.undefined;
            });
            it('should send packet headers', async () => {
                sendToQueueStub.callsFake((a, b, c, d) => d());
                const requestHeaders = { '1': '123' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                await client['dispatchEvent'](msg);
                (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql(requestHeaders);
            });
            it('should combine packet and static headers', async () => {
                sendToQueueStub.callsFake((a, b, c, d) => d());
                const staticHeaders = { 'client-id': 'some-client-id' };
                untypedClient.options.headers = staticHeaders;
                const requestHeaders = { '1': '123' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                await client['dispatchEvent'](msg);
                (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql({
                    ...staticHeaders,
                    ...requestHeaders,
                });
            });
            it('should prefer packet headers over static headers', async () => {
                sendToQueueStub.callsFake((a, b, c, d) => d());
                const staticHeaders = { 'client-id': 'some-client-id' };
                untypedClient.options.headers = staticHeaders;
                const requestHeaders = { 'client-id': 'override-client-id' };
                msg.data = new record_builders_1.RmqRecord('data', { headers: requestHeaders });
                await client['dispatchEvent'](msg);
                (0, chai_1.expect)(sendToQueueStub.getCall(0).args[2].headers).to.eql(requestHeaders);
            });
        });
    });
});
