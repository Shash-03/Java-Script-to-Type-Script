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
const assert = __importStar(require("assert"));
const async_js_1 = require("../../../../../base/common/async.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const types_js_1 = require("../../../../../base/common/types.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const instantiationServiceMock_js_1 = require("../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const productService_js_1 = require("../../../../../platform/product/common/productService.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const output_js_1 = require("../../../../services/output/common/output.js");
const workbenchTestServices_js_1 = require("../../../../test/common/workbenchTestServices.js");
const mcpServerConnection_js_1 = require("../../common/mcpServerConnection.js");
const mcpTypes_js_1 = require("../../common/mcpTypes.js");
const mcpRegistryTypes_js_1 = require("./mcpRegistryTypes.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const event_js_1 = require("../../../../../base/common/event.js");
const mcpTaskManager_js_1 = require("../../common/mcpTaskManager.js");
class TestMcpHostDelegate extends lifecycle_js_1.Disposable {
    constructor() {
        super();
        this._canStartValue = true;
        this.priority = 0;
        this._transport = this._register(new mcpRegistryTypes_js_1.TestMcpMessageTransport());
    }
    substituteVariables(serverDefinition, launch) {
        return Promise.resolve(launch);
    }
    canStart() {
        return this._canStartValue;
    }
    start() {
        if (!this._canStartValue) {
            throw new Error('Cannot start server');
        }
        return this._transport;
    }
    getTransport() {
        return this._transport;
    }
    setCanStart(value) {
        this._canStartValue = value;
    }
    waitForInitialProviderPromises() {
        return Promise.resolve();
    }
}
suite('Workbench - MCP - ServerConnection', () => {
    const store = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let instantiationService;
    let delegate;
    let transport;
    let collection;
    let serverDefinition;
    setup(() => {
        delegate = store.add(new TestMcpHostDelegate());
        transport = delegate.getTransport();
        // Setup test services
        const services = new serviceCollection_js_1.ServiceCollection([log_js_1.ILoggerService, store.add(new workbenchTestServices_js_1.TestLoggerService())], [output_js_1.IOutputService, (0, types_js_1.upcast)({ showChannel: () => { } })], [storage_js_1.IStorageService, store.add(new workbenchTestServices_js_1.TestStorageService())], [productService_js_1.IProductService, workbenchTestServices_js_1.TestProductService]);
        instantiationService = store.add(new instantiationServiceMock_js_1.TestInstantiationService(services));
        // Create test collection
        collection = {
            id: 'test-collection',
            label: 'Test Collection',
            remoteAuthority: null,
            serverDefinitions: (0, observable_js_1.observableValue)('serverDefs', []),
            trustBehavior: mcpTypes_js_1.McpServerTrust.Kind.Trusted,
            scope: storage_js_1.StorageScope.APPLICATION,
            configTarget: configuration_js_1.ConfigurationTarget.USER,
        };
        // Create server definition
        serverDefinition = {
            id: 'test-server',
            label: 'Test Server',
            cacheNonce: 'a',
            launch: {
                type: mcpTypes_js_1.McpServerTransportType.Stdio,
                command: 'test-command',
                args: [],
                env: {},
                envFile: undefined,
                cwd: '/test'
            }
        };
    });
    function waitForHandler(cnx) {
        const handler = cnx.handler.get();
        if (handler) {
            return Promise.resolve(handler);
        }
        return new Promise(resolve => {
            const disposable = (0, observable_js_1.autorun)(reader => {
                const handler = cnx.handler.read(reader);
                if (handler) {
                    disposable.dispose();
                    resolve(handler);
                }
            });
        });
    }
    test('should start and set state to Running when transport succeeds', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise = connection.start({});
        // Simulate successful connection
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        const state = await startPromise;
        assert.strictEqual(state.state, mcpTypes_js_1.McpConnectionState.Kind.Running);
        transport.simulateInitialized();
        assert.ok(await waitForHandler(connection));
    });
    test('should handle errors during start', async () => {
        // Setup delegate to fail on start
        delegate.setCanStart(false);
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const state = await connection.start({});
        assert.strictEqual(state.state, mcpTypes_js_1.McpConnectionState.Kind.Error);
        assert.ok(state.message);
    });
    test('should handle transport errors', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise = connection.start({});
        // Simulate error in transport
        transport.setConnectionState({
            state: mcpTypes_js_1.McpConnectionState.Kind.Error,
            message: 'Test error message'
        });
        const state = await startPromise;
        assert.strictEqual(state.state, mcpTypes_js_1.McpConnectionState.Kind.Error);
        assert.strictEqual(state.message, 'Test error message');
    });
    test('should stop and set state to Stopped', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise = connection.start({});
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await startPromise;
        // Stop the connection
        const stopPromise = connection.stop();
        await stopPromise;
        assert.strictEqual(connection.state.get().state, mcpTypes_js_1.McpConnectionState.Kind.Stopped);
    });
    test('should not restart if already starting', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise1 = connection.start({});
        // Try to start again while starting
        const startPromise2 = connection.start({});
        // Simulate successful connection
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        const state1 = await startPromise1;
        const state2 = await startPromise2;
        // Both promises should resolve to the same state
        assert.strictEqual(state1.state, mcpTypes_js_1.McpConnectionState.Kind.Running);
        assert.strictEqual(state2.state, mcpTypes_js_1.McpConnectionState.Kind.Running);
        transport.simulateInitialized();
        assert.ok(await waitForHandler(connection));
        connection.dispose();
    });
    test('should clean up when disposed', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        // Start the connection
        const startPromise = connection.start({});
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await startPromise;
        // Dispose the connection
        connection.dispose();
        assert.strictEqual(connection.state.get().state, mcpTypes_js_1.McpConnectionState.Kind.Stopped);
    });
    test('should log transport messages', async () => {
        // Track logged messages
        const loggedMessages = [];
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, {
            onDidChangeLogLevel: event_js_1.Event.None,
            getLevel: () => log_js_1.LogLevel.Debug,
            info: (message) => {
                loggedMessages.push(message);
            },
            error: () => { },
            dispose: () => { }
        }, false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise = connection.start({});
        // Simulate log message from transport
        transport.simulateLog('Test log message');
        // Set connection to running
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await startPromise;
        // Check that the message was logged
        assert.ok(loggedMessages.some(msg => msg === 'Test log message'));
        connection.dispose();
        await (0, async_js_1.timeout)(10);
    });
    test('should correctly handle transitions to and from error state', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // Start the connection
        const startPromise = connection.start({});
        // Transition to error state
        const errorState = {
            state: mcpTypes_js_1.McpConnectionState.Kind.Error,
            message: 'Temporary error'
        };
        transport.setConnectionState(errorState);
        let state = await startPromise;
        assert.equal(state, errorState);
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Stopped });
        // Transition back to running state
        const startPromise2 = connection.start({});
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        state = await startPromise2;
        assert.deepStrictEqual(state, { state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        connection.dispose();
        await (0, async_js_1.timeout)(10);
    });
    test('should handle multiple start/stop cycles', async () => {
        // Create server connection
        const connection = instantiationService.createInstance(mcpServerConnection_js_1.McpServerConnection, collection, serverDefinition, delegate, serverDefinition.launch, new log_js_1.NullLogger(), false, store.add(new mcpTaskManager_js_1.McpTaskManager()));
        store.add(connection);
        // First cycle
        let startPromise = connection.start({});
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await startPromise;
        await connection.stop();
        assert.deepStrictEqual(connection.state.get(), { state: mcpTypes_js_1.McpConnectionState.Kind.Stopped });
        // Second cycle
        startPromise = connection.start({});
        transport.setConnectionState({ state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await startPromise;
        assert.deepStrictEqual(connection.state.get(), { state: mcpTypes_js_1.McpConnectionState.Kind.Running });
        await connection.stop();
        assert.deepStrictEqual(connection.state.get(), { state: mcpTypes_js_1.McpConnectionState.Kind.Stopped });
        connection.dispose();
        await (0, async_js_1.timeout)(10);
    });
});
