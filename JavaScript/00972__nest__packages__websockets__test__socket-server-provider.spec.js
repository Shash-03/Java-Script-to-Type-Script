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
const application_config_1 = require("@nestjs/core/application-config");
const chai_1 = require("chai");
const sinon = __importStar(require("sinon"));
const ws_adapter_1 = require("../adapters/ws-adapter");
const socket_server_provider_1 = require("../socket-server-provider");
const sockets_container_1 = require("../sockets-container");
class NoopAdapter extends ws_adapter_1.AbstractWsAdapter {
    create(port, options) { }
    bindMessageHandlers(client, handlers) { }
}
describe('SocketServerProvider', () => {
    let instance;
    let socketsContainer, mockContainer;
    beforeEach(() => {
        socketsContainer = new sockets_container_1.SocketsContainer();
        mockContainer = sinon.mock(socketsContainer);
        instance = new socket_server_provider_1.SocketServerProvider(socketsContainer, new application_config_1.ApplicationConfig(new NoopAdapter()));
    });
    describe('scanForSocketServer', () => {
        let createSocketServerSpy;
        const path = 'localhost:3030';
        const port = 30;
        beforeEach(() => {
            createSocketServerSpy = sinon.spy(instance, 'createSocketServer');
        });
        afterEach(() => {
            mockContainer.restore();
        });
        it(`should return stored server`, () => {
            const server = { test: 'test' };
            mockContainer.expects('getOneByConfig').returns(server);
            const result = instance.scanForSocketServer({ namespace: null }, port);
            (0, chai_1.expect)(createSocketServerSpy.called).to.be.false;
            (0, chai_1.expect)(result).to.eq(server);
        });
        it(`should call "createSocketServer" when server is not stored already`, () => {
            mockContainer.expects('getOneByConfig').returns(null);
            instance.scanForSocketServer({ path }, port);
            (0, chai_1.expect)(createSocketServerSpy.called).to.be.true;
        });
        it(`should call "decorateWithNamespace" when namespace is specified`, () => {
            const decorateWithNamespaceSpy = sinon.spy(instance, 'decorateWithNamespace');
            instance.scanForSocketServer({ path, namespace: 'random' }, port);
            (0, chai_1.expect)(decorateWithNamespaceSpy.called).to.be.true;
        });
        describe('when namespace is specified and server does exist already', () => {
            it(`should call "decorateWithNamespace" and not call "createSocketServer"`, () => {
                const server = { test: 'test' };
                mockContainer.expects('getOneByConfig').returns(server);
                const decorateWithNamespaceSpy = sinon.spy(instance, 'decorateWithNamespace');
                instance.scanForSocketServer({ path, namespace: 'random' }, port);
                (0, chai_1.expect)(decorateWithNamespaceSpy.called).to.be.true;
                (0, chai_1.expect)(createSocketServerSpy.called).to.be.false;
            });
        });
    });
});
