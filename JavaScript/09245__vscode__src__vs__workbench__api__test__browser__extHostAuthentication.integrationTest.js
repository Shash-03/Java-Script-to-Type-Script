"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const assert_1 = __importDefault(require("assert"));
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const testDialogService_js_1 = require("../../../../platform/dialogs/test/common/testDialogService.js");
const instantiationServiceMock_js_1 = require("../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const notification_js_1 = require("../../../../platform/notification/common/notification.js");
const testNotificationService_js_1 = require("../../../../platform/notification/test/common/testNotificationService.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const telemetry_js_1 = require("../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../platform/telemetry/common/telemetryUtils.js");
const mainThreadAuthentication_js_1 = require("../../browser/mainThreadAuthentication.js");
const extHost_protocol_js_1 = require("../../common/extHost.protocol.js");
const extHostAuthentication_js_1 = require("../../common/extHostAuthentication.js");
const activity_js_1 = require("../../../services/activity/common/activity.js");
const authenticationService_js_1 = require("../../../services/authentication/browser/authenticationService.js");
const authentication_js_1 = require("../../../services/authentication/common/authentication.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const remoteAgentService_js_1 = require("../../../services/remote/common/remoteAgentService.js");
const testRPCProtocol_js_1 = require("../common/testRPCProtocol.js");
const workbenchTestServices_js_1 = require("../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../test/common/workbenchTestServices.js");
const environmentService_js_1 = require("../../../services/environment/browser/environmentService.js");
const productService_js_1 = require("../../../../platform/product/common/productService.js");
const authenticationAccessService_js_1 = require("../../../services/authentication/browser/authenticationAccessService.js");
const authenticationUsageService_js_1 = require("../../../services/authentication/browser/authenticationUsageService.js");
const authenticationExtensionsService_js_1 = require("../../../services/authentication/browser/authenticationExtensionsService.js");
const log_js_1 = require("../../../../platform/log/common/log.js");
const extHostWindow_js_1 = require("../../common/extHostWindow.js");
const mainThreadWindow_js_1 = require("../../browser/mainThreadWindow.js");
const host_js_1 = require("../../../services/host/browser/host.js");
const opener_js_1 = require("../../../../platform/opener/common/opener.js");
const userActivityService_js_1 = require("../../../services/userActivity/common/userActivityService.js");
const extHostUrls_js_1 = require("../../common/extHostUrls.js");
const secrets_js_1 = require("../../../../platform/secrets/common/secrets.js");
const testSecretStorageService_js_1 = require("../../../../platform/secrets/test/common/testSecretStorageService.js");
const dynamicAuthenticationProviderStorage_js_1 = require("../../../services/authentication/common/dynamicAuthenticationProviderStorage.js");
const dynamicAuthenticationProviderStorageService_js_1 = require("../../../services/authentication/browser/dynamicAuthenticationProviderStorageService.js");
const extHostProgress_js_1 = require("../../common/extHostProgress.js");
const utils_js_1 = require("../../../../base/test/common/utils.js");
const serviceCollection_js_1 = require("../../../../platform/instantiation/common/serviceCollection.js");
const descriptors_js_1 = require("../../../../platform/instantiation/common/descriptors.js");
class AuthQuickPick {
    constructor() {
        this.items = [];
    }
    get selectedItems() {
        return this.items;
    }
    onDidAccept(listener) {
        this.accept = listener;
    }
    onDidHide(listener) {
        this.hide = listener;
    }
    dispose() {
    }
    show() {
        this.accept?.({ inBackground: false });
        this.hide?.({ reason: quickInput_js_1.QuickInputHideReason.Other });
    }
}
class AuthTestQuickInputService extends workbenchTestServices_js_1.TestQuickInputService {
    createQuickPick() {
        // eslint-disable-next-line local/code-no-any-casts
        return new AuthQuickPick();
    }
}
class TestAuthUsageService {
    initializeExtensionUsageCache() { return Promise.resolve(); }
    extensionUsesAuth(extensionId) { return Promise.resolve(false); }
    readAccountUsages(providerId, accountName) { return []; }
    removeAccountUsage(providerId, accountName) { }
    addAccountUsage(providerId, accountName, scopes, extensionId, extensionName) { }
}
class TestAuthProvider {
    constructor(authProviderName) {
        this.authProviderName = authProviderName;
        this.id = 1;
        this.sessions = new Map();
        this.onDidChangeSessions = () => { return { dispose() { } }; };
    }
    async getSessions(scopes) {
        if (!scopes) {
            return [...this.sessions.values()];
        }
        if (scopes[0] === 'return multiple') {
            return [...this.sessions.values()];
        }
        const sessions = this.sessions.get(scopes.join(' '));
        return sessions ? [sessions] : [];
    }
    async createSession(scopes) {
        const scopesStr = scopes.join(' ');
        const session = {
            scopes,
            id: `${this.id}`,
            account: {
                label: this.authProviderName,
                id: `${this.id}`,
            },
            accessToken: Math.random() + '',
        };
        this.sessions.set(scopesStr, session);
        this.id++;
        return session;
    }
    async removeSession(sessionId) {
        this.sessions.delete(sessionId);
    }
}
suite('ExtHostAuthentication', () => {
    const disposables = (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    let extHostAuthentication;
    let mainInstantiationService;
    setup(async () => {
        // services
        const services = new serviceCollection_js_1.ServiceCollection();
        services.set(log_js_1.ILogService, new descriptors_js_1.SyncDescriptor(log_js_1.NullLogService));
        services.set(dialogs_js_1.IDialogService, new descriptors_js_1.SyncDescriptor(testDialogService_js_1.TestDialogService, [{ confirmed: true }]));
        services.set(storage_js_1.IStorageService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_2.TestStorageService));
        services.set(secrets_js_1.ISecretStorageService, new descriptors_js_1.SyncDescriptor(testSecretStorageService_js_1.TestSecretStorageService));
        services.set(dynamicAuthenticationProviderStorage_js_1.IDynamicAuthenticationProviderStorageService, new descriptors_js_1.SyncDescriptor(dynamicAuthenticationProviderStorageService_js_1.DynamicAuthenticationProviderStorageService));
        services.set(quickInput_js_1.IQuickInputService, new descriptors_js_1.SyncDescriptor(AuthTestQuickInputService));
        services.set(extensions_js_1.IExtensionService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_2.TestExtensionService));
        services.set(activity_js_1.IActivityService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_2.TestActivityService));
        services.set(remoteAgentService_js_1.IRemoteAgentService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_1.TestRemoteAgentService));
        services.set(notification_js_1.INotificationService, new descriptors_js_1.SyncDescriptor(testNotificationService_js_1.TestNotificationService));
        services.set(host_js_1.IHostService, new descriptors_js_1.SyncDescriptor(workbenchTestServices_js_1.TestHostService));
        services.set(userActivityService_js_1.IUserActivityService, new descriptors_js_1.SyncDescriptor(userActivityService_js_1.UserActivityService));
        services.set(authenticationAccessService_js_1.IAuthenticationAccessService, new descriptors_js_1.SyncDescriptor(authenticationAccessService_js_1.AuthenticationAccessService));
        services.set(authentication_js_1.IAuthenticationService, new descriptors_js_1.SyncDescriptor(authenticationService_js_1.AuthenticationService));
        services.set(authenticationUsageService_js_1.IAuthenticationUsageService, new descriptors_js_1.SyncDescriptor(TestAuthUsageService));
        services.set(authentication_js_1.IAuthenticationExtensionsService, new descriptors_js_1.SyncDescriptor(authenticationExtensionsService_js_1.AuthenticationExtensionsService));
        mainInstantiationService = disposables.add(new instantiationServiceMock_js_1.TestInstantiationService(services, undefined, undefined, true));
        // stubs
        // eslint-disable-next-line local/code-no-dangerous-type-assertions
        mainInstantiationService.stub(opener_js_1.IOpenerService, {});
        mainInstantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        mainInstantiationService.stub(environmentService_js_1.IBrowserWorkbenchEnvironmentService, workbenchTestServices_js_1.TestEnvironmentService);
        mainInstantiationService.stub(productService_js_1.IProductService, workbenchTestServices_js_2.TestProductService);
        const rpcProtocol = disposables.add(new testRPCProtocol_js_1.TestRPCProtocol());
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadAuthentication, disposables.add(mainInstantiationService.createInstance(mainThreadAuthentication_js_1.MainThreadAuthentication, rpcProtocol)));
        rpcProtocol.set(extHost_protocol_js_1.MainContext.MainThreadWindow, disposables.add(mainInstantiationService.createInstance(mainThreadWindow_js_1.MainThreadWindow, rpcProtocol)));
        // eslint-disable-next-line local/code-no-any-casts
        const initData = {
            environment: {
                appUriScheme: 'test',
                appName: 'Test'
            }
        };
        extHostAuthentication = new extHostAuthentication_js_1.ExtHostAuthentication(rpcProtocol, 
        // eslint-disable-next-line local/code-no-any-casts
        {
            environment: {
                appUriScheme: 'test',
                appName: 'Test'
            }
        }, new extHostWindow_js_1.ExtHostWindow(initData, rpcProtocol), new extHostUrls_js_1.ExtHostUrls(rpcProtocol), new extHostProgress_js_1.ExtHostProgress(rpcProtocol), disposables.add(new workbenchTestServices_js_2.TestLoggerService()), new log_js_1.NullLogService());
        rpcProtocol.set(extHost_protocol_js_1.ExtHostContext.ExtHostAuthentication, extHostAuthentication);
        disposables.add(extHostAuthentication.registerAuthenticationProvider('test', 'test provider', new TestAuthProvider('test')));
        disposables.add(extHostAuthentication.registerAuthenticationProvider('test-multiple', 'test multiple provider', new TestAuthProvider('test-multiple'), { supportsMultipleAccounts: true }));
    });
    test('createIfNone - true', async () => {
        const scopes = ['foo'];
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
    });
    test('createIfNone - false', async () => {
        const scopes = ['foo'];
        const nosession = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {});
        assert_1.default.strictEqual(nosession, undefined);
        // Now create the session
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {});
        assert_1.default.strictEqual(session2?.id, session.id);
        assert_1.default.strictEqual(session2?.scopes[0], session.scopes[0]);
        assert_1.default.strictEqual(session2?.accessToken, session.accessToken);
    });
    // should behave the same as createIfNone: false
    test('silent - true', async () => {
        const scopes = ['foo'];
        const nosession = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            silent: true
        });
        assert_1.default.strictEqual(nosession, undefined);
        // Now create the session
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            silent: true
        });
        assert_1.default.strictEqual(session.id, session2?.id);
        assert_1.default.strictEqual(session.scopes[0], session2?.scopes[0]);
    });
    test('forceNewSession - true - existing session', async () => {
        const scopes = ['foo'];
        const session1 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            createIfNone: true
        });
        // Now create the session
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            forceNewSession: true
        });
        assert_1.default.strictEqual(session2?.id, '2');
        assert_1.default.strictEqual(session2?.scopes[0], 'foo');
        assert_1.default.notStrictEqual(session1.accessToken, session2?.accessToken);
    });
    // Should behave like createIfNone: true
    test('forceNewSession - true - no existing session', async () => {
        const scopes = ['foo'];
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            forceNewSession: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
    });
    test('forceNewSession - detail', async () => {
        const scopes = ['foo'];
        const session1 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            createIfNone: true
        });
        // Now create the session
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', scopes, {
            forceNewSession: { detail: 'bar' }
        });
        assert_1.default.strictEqual(session2?.id, '2');
        assert_1.default.strictEqual(session2?.scopes[0], 'foo');
        assert_1.default.notStrictEqual(session1.accessToken, session2?.accessToken);
    });
    //#region Multi-Account AuthProvider
    test('clearSessionPreference - true', async () => {
        const scopes = ['foo'];
        // Now create the session
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], scopes[0]);
        const scopes2 = ['bar'];
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes2, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session2?.id, '2');
        assert_1.default.strictEqual(session2?.scopes[0], scopes2[0]);
        const session3 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['return multiple'], {
            clearSessionPreference: true,
            createIfNone: true
        });
        // clearing session preference causes us to get the first session
        // because it would normally show a quick pick for the user to choose
        assert_1.default.strictEqual(session3?.id, session.id);
        assert_1.default.strictEqual(session3?.scopes[0], session.scopes[0]);
        assert_1.default.strictEqual(session3?.accessToken, session.accessToken);
    });
    test('silently getting session should return a session (if any) regardless of preference - fixes #137819', async () => {
        const scopes = ['foo'];
        // Now create the session
        const session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], scopes[0]);
        const scopes2 = ['bar'];
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes2, {
            createIfNone: true
        });
        assert_1.default.strictEqual(session2?.id, '2');
        assert_1.default.strictEqual(session2?.scopes[0], scopes2[0]);
        const shouldBeSession1 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes, {});
        assert_1.default.strictEqual(shouldBeSession1?.id, session.id);
        assert_1.default.strictEqual(shouldBeSession1?.scopes[0], session.scopes[0]);
        assert_1.default.strictEqual(shouldBeSession1?.accessToken, session.accessToken);
        const shouldBeSession2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', scopes2, {});
        assert_1.default.strictEqual(shouldBeSession2?.id, session2.id);
        assert_1.default.strictEqual(shouldBeSession2?.scopes[0], session2.scopes[0]);
        assert_1.default.strictEqual(shouldBeSession2?.accessToken, session2.accessToken);
    });
    //#endregion
    //#region error cases
    test('createIfNone and forceNewSession', async () => {
        try {
            await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', ['foo'], {
                createIfNone: true,
                forceNewSession: true
            });
            assert_1.default.fail('should have thrown an Error.');
        }
        catch (e) {
            assert_1.default.ok(e);
        }
    });
    test('forceNewSession and silent', async () => {
        try {
            await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', ['foo'], {
                forceNewSession: true,
                silent: true
            });
            assert_1.default.fail('should have thrown an Error.');
        }
        catch (e) {
            assert_1.default.ok(e);
        }
    });
    test('createIfNone and silent', async () => {
        try {
            await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', ['foo'], {
                createIfNone: true,
                silent: true
            });
            assert_1.default.fail('should have thrown an Error.');
        }
        catch (e) {
            assert_1.default.ok(e);
        }
    });
    test('Can get multiple sessions (with different scopes) in one extension', async () => {
        let session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['foo'], {
            createIfNone: true
        });
        session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['bar'], {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '2');
        assert_1.default.strictEqual(session?.scopes[0], 'bar');
        session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['foo'], {
            createIfNone: false
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
    });
    test('Can get multiple sessions (from different providers) in one extension', async () => {
        let session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['foo'], {
            createIfNone: true
        });
        session = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', ['foo'], {
            createIfNone: true
        });
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
        assert_1.default.strictEqual(session?.account.label, 'test');
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['foo'], {
            createIfNone: false
        });
        assert_1.default.strictEqual(session2?.id, '1');
        assert_1.default.strictEqual(session2?.scopes[0], 'foo');
        assert_1.default.strictEqual(session2?.account.label, 'test-multiple');
    });
    test('Can get multiple sessions (from different providers) in one extension at the same time', async () => {
        const sessionP = extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test', ['foo'], {
            createIfNone: true
        });
        const session2P = extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'test-multiple', ['foo'], {
            createIfNone: true
        });
        const session = await sessionP;
        assert_1.default.strictEqual(session?.id, '1');
        assert_1.default.strictEqual(session?.scopes[0], 'foo');
        assert_1.default.strictEqual(session?.account.label, 'test');
        const session2 = await session2P;
        assert_1.default.strictEqual(session2?.id, '1');
        assert_1.default.strictEqual(session2?.scopes[0], 'foo');
        assert_1.default.strictEqual(session2?.account.label, 'test-multiple');
    });
    //#endregion
    //#region Race Condition and Sequencing Tests
    test('concurrent operations on same provider are serialized', async () => {
        const provider = new TestAuthProvider('concurrent-test');
        const operationOrder = [];
        // Mock the provider methods to track operation order
        const originalCreateSession = provider.createSession.bind(provider);
        const originalGetSessions = provider.getSessions.bind(provider);
        provider.createSession = async (scopes) => {
            operationOrder.push(`create-start-${scopes[0]}`);
            await new Promise(resolve => setTimeout(resolve, 20)); // Simulate async work
            const result = await originalCreateSession(scopes);
            operationOrder.push(`create-end-${scopes[0]}`);
            return result;
        };
        provider.getSessions = async (scopes) => {
            const scopeKey = scopes ? scopes[0] : 'all';
            operationOrder.push(`get-start-${scopeKey}`);
            await new Promise(resolve => setTimeout(resolve, 10)); // Simulate async work
            const result = await originalGetSessions(scopes);
            operationOrder.push(`get-end-${scopeKey}`);
            return result;
        };
        const disposable = extHostAuthentication.registerAuthenticationProvider('concurrent-test', 'Concurrent Test', provider);
        disposables.add(disposable);
        // Start multiple operations simultaneously on the same provider
        const promises = [
            extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'concurrent-test', ['scope1'], { createIfNone: true }),
            extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'concurrent-test', ['scope2'], { createIfNone: true }),
            extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'concurrent-test', ['scope1'], {}) // This should get the existing session
        ];
        await Promise.all(promises);
        // Verify that operations were serialized - no overlapping operations
        // Build a map of operation starts to their corresponding ends
        const operationPairs = [];
        for (let i = 0; i < operationOrder.length; i++) {
            const current = operationOrder[i];
            if (current.includes('-start-')) {
                const scope = current.split('-start-')[1];
                const operationType = current.split('-start-')[0];
                const endOperation = `${operationType}-end-${scope}`;
                const endIndex = operationOrder.indexOf(endOperation, i + 1);
                if (endIndex !== -1) {
                    operationPairs.push({
                        start: i,
                        end: endIndex,
                        operation: `${operationType}-${scope}`
                    });
                }
            }
        }
        // Verify no operations overlap (serialization)
        for (let i = 0; i < operationPairs.length; i++) {
            for (let j = i + 1; j < operationPairs.length; j++) {
                const op1 = operationPairs[i];
                const op2 = operationPairs[j];
                // Operations should not overlap - one should completely finish before the other starts
                const op1EndsBeforeOp2Starts = op1.end < op2.start;
                const op2EndsBeforeOp1Starts = op2.end < op1.start;
                assert_1.default.ok(op1EndsBeforeOp2Starts || op2EndsBeforeOp1Starts, `Operations ${op1.operation} and ${op2.operation} should not overlap. ` +
                    `Op1: ${op1.start}-${op1.end}, Op2: ${op2.start}-${op2.end}. ` +
                    `Order: [${operationOrder.join(', ')}]`);
            }
        }
        // Verify we have the expected operations
        assert_1.default.ok(operationOrder.includes('create-start-scope1'), 'Should have created session for scope1');
        assert_1.default.ok(operationOrder.includes('create-end-scope1'), 'Should have completed creating session for scope1');
        assert_1.default.ok(operationOrder.includes('create-start-scope2'), 'Should have created session for scope2');
        assert_1.default.ok(operationOrder.includes('create-end-scope2'), 'Should have completed creating session for scope2');
        // The third call should use getSessions to find the existing scope1 session
        assert_1.default.ok(operationOrder.includes('get-start-scope1'), 'Should have called getSessions for existing scope1 session');
        assert_1.default.ok(operationOrder.includes('get-end-scope1'), 'Should have completed getSessions for existing scope1 session');
    });
    test('provider registration and immediate disposal race condition', async () => {
        const provider = new TestAuthProvider('race-test');
        // Register and immediately dispose
        const disposable = extHostAuthentication.registerAuthenticationProvider('race-test', 'Race Test', provider);
        disposable.dispose();
        // Try to use the provider after disposal - should fail gracefully
        try {
            await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'race-test', ['scope'], { createIfNone: true });
            assert_1.default.fail('Should have thrown an error for non-existent provider');
        }
        catch (error) {
            // Expected - provider should be unavailable
            assert_1.default.ok(error);
        }
    });
    test('provider re-registration after proper disposal', async () => {
        const provider1 = new TestAuthProvider('reregister-test-1');
        const provider2 = new TestAuthProvider('reregister-test-2');
        // First registration
        const disposable1 = extHostAuthentication.registerAuthenticationProvider('reregister-test', 'Provider 1', provider1);
        // Create a session with first provider
        const session1 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'reregister-test', ['scope'], { createIfNone: true });
        assert_1.default.strictEqual(session1?.account.label, 'reregister-test-1');
        // Dispose first provider
        disposable1.dispose();
        // Re-register with different provider
        const disposable2 = extHostAuthentication.registerAuthenticationProvider('reregister-test', 'Provider 2', provider2);
        disposables.add(disposable2);
        // Create session with second provider
        const session2 = await extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'reregister-test', ['scope'], { createIfNone: true });
        assert_1.default.strictEqual(session2?.account.label, 'reregister-test-2');
        assert_1.default.notStrictEqual(session1?.accessToken, session2?.accessToken);
    });
    test('session operations during provider lifecycle changes', async () => {
        const provider = new TestAuthProvider('lifecycle-test');
        const disposable = extHostAuthentication.registerAuthenticationProvider('lifecycle-test', 'Lifecycle Test', provider);
        // Start a session creation
        const sessionPromise = extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'lifecycle-test', ['scope'], { createIfNone: true });
        // Don't dispose immediately - let the session creation start
        await new Promise(resolve => setTimeout(resolve, 5));
        // Dispose the provider while the session creation is likely still in progress
        disposable.dispose();
        // The session creation should complete successfully even if we dispose during the operation
        const session = await sessionPromise;
        assert_1.default.ok(session);
        assert_1.default.strictEqual(session.account.label, 'lifecycle-test');
    });
    test('operations on different providers run concurrently', async () => {
        const provider1 = new TestAuthProvider('concurrent-1');
        const provider2 = new TestAuthProvider('concurrent-2');
        let provider1Started = false;
        let provider2Started = false;
        let provider1Finished = false;
        let provider2Finished = false;
        let concurrencyVerified = false;
        // Override createSession to track timing
        const originalCreate1 = provider1.createSession.bind(provider1);
        const originalCreate2 = provider2.createSession.bind(provider2);
        provider1.createSession = async (scopes) => {
            provider1Started = true;
            await new Promise(resolve => setTimeout(resolve, 20));
            const result = await originalCreate1(scopes);
            provider1Finished = true;
            return result;
        };
        provider2.createSession = async (scopes) => {
            provider2Started = true;
            // Provider 2 should start before provider 1 finishes (concurrent execution)
            if (provider1Started && !provider1Finished) {
                concurrencyVerified = true;
            }
            await new Promise(resolve => setTimeout(resolve, 10));
            const result = await originalCreate2(scopes);
            provider2Finished = true;
            return result;
        };
        const disposable1 = extHostAuthentication.registerAuthenticationProvider('concurrent-1', 'Concurrent 1', provider1);
        const disposable2 = extHostAuthentication.registerAuthenticationProvider('concurrent-2', 'Concurrent 2', provider2);
        disposables.add(disposable1);
        disposables.add(disposable2);
        // Start operations on both providers simultaneously
        const [session1, session2] = await Promise.all([
            extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'concurrent-1', ['scope'], { createIfNone: true }),
            extHostAuthentication.getSession(extensions_js_1.nullExtensionDescription, 'concurrent-2', ['scope'], { createIfNone: true })
        ]);
        // Verify both operations completed successfully
        assert_1.default.ok(session1);
        assert_1.default.ok(session2);
        assert_1.default.ok(provider1Started, 'Provider 1 should have started');
        assert_1.default.ok(provider2Started, 'Provider 2 should have started');
        assert_1.default.ok(provider1Finished, 'Provider 1 should have finished');
        assert_1.default.ok(provider2Finished, 'Provider 2 should have finished');
        assert_1.default.strictEqual(session1.account.label, 'concurrent-1');
        assert_1.default.strictEqual(session2.account.label, 'concurrent-2');
        // Verify that operations ran concurrently (provider 2 started while provider 1 was still running)
        assert_1.default.ok(concurrencyVerified, 'Operations should have run concurrently - provider 2 should start while provider 1 is still running');
    });
    //#endregion
});
