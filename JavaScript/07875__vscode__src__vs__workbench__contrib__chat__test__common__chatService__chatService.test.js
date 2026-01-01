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
const event_js_1 = require("../../../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../../../base/common/htmlContent.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const snapshot_js_1 = require("../../../../../../base/test/common/snapshot.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const configuration_js_1 = require("../../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../../platform/configuration/test/common/testConfigurationService.js");
const contextkey_js_1 = require("../../../../../../platform/contextkey/common/contextkey.js");
const environment_js_1 = require("../../../../../../platform/environment/common/environment.js");
const files_js_1 = require("../../../../../../platform/files/common/files.js");
const serviceCollection_js_1 = require("../../../../../../platform/instantiation/common/serviceCollection.js");
const instantiationServiceMock_js_1 = require("../../../../../../platform/instantiation/test/common/instantiationServiceMock.js");
const mockKeybindingService_js_1 = require("../../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const log_js_1 = require("../../../../../../platform/log/common/log.js");
const storage_js_1 = require("../../../../../../platform/storage/common/storage.js");
const telemetry_js_1 = require("../../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../../platform/telemetry/common/telemetryUtils.js");
const userDataProfile_js_1 = require("../../../../../../platform/userDataProfile/common/userDataProfile.js");
const workspace_js_1 = require("../../../../../../platform/workspace/common/workspace.js");
const assignmentService_js_1 = require("../../../../../services/assignment/common/assignmentService.js");
const nullAssignmentService_js_1 = require("../../../../../services/assignment/test/common/nullAssignmentService.js");
const extensions_js_1 = require("../../../../../services/extensions/common/extensions.js");
const lifecycle_js_2 = require("../../../../../services/lifecycle/common/lifecycle.js");
const viewsService_js_1 = require("../../../../../services/views/common/viewsService.js");
const workbenchTestServices_js_1 = require("../../../../../test/common/workbenchTestServices.js");
const mcpTypes_js_1 = require("../../../../mcp/common/mcpTypes.js");
const testMcpService_js_1 = require("../../../../mcp/test/common/testMcpService.js");
const chatAgents_js_1 = require("../../../common/participants/chatAgents.js");
const chatEditingService_js_1 = require("../../../common/editing/chatEditingService.js");
const chatService_js_1 = require("../../../common/chatService/chatService.js");
const chatServiceImpl_js_1 = require("../../../common/chatService/chatServiceImpl.js");
const chatSlashCommands_js_1 = require("../../../common/participants/chatSlashCommands.js");
const chatVariables_js_1 = require("../../../common/attachments/chatVariables.js");
const constants_js_1 = require("../../../common/constants.js");
const mockChatService_js_1 = require("./mockChatService.js");
const mockChatVariables_js_1 = require("../mockChatVariables.js");
const chatAgentWithUsedContextId = 'ChatProviderWithUsedContext';
const chatAgentWithUsedContext = {
    id: chatAgentWithUsedContextId,
    name: chatAgentWithUsedContextId,
    extensionId: extensions_js_1.nullExtensionDescription.identifier,
    extensionVersion: undefined,
    publisherDisplayName: '',
    extensionPublisherId: '',
    extensionDisplayName: '',
    locations: [constants_js_1.ChatAgentLocation.Chat],
    modes: [constants_js_1.ChatModeKind.Ask],
    metadata: {},
    slashCommands: [],
    disambiguation: [],
    async invoke(request, progress, history, token) {
        progress([{
                documents: [
                    {
                        uri: uri_js_1.URI.file('/test/path/to/file'),
                        version: 3,
                        ranges: [
                            new range_js_1.Range(1, 1, 2, 2)
                        ]
                    }
                ],
                kind: 'usedContext'
            }]);
        return { metadata: { metadataKey: 'value' } };
    },
    async provideFollowups(sessionId, token) {
        return [{ kind: 'reply', message: 'Something else', agentId: '', tooltip: 'a tooltip' }];
    },
};
const chatAgentWithMarkdownId = 'ChatProviderWithMarkdown';
const chatAgentWithMarkdown = {
    id: chatAgentWithMarkdownId,
    name: chatAgentWithMarkdownId,
    extensionId: extensions_js_1.nullExtensionDescription.identifier,
    extensionVersion: undefined,
    publisherDisplayName: '',
    extensionPublisherId: '',
    extensionDisplayName: '',
    locations: [constants_js_1.ChatAgentLocation.Chat],
    modes: [constants_js_1.ChatModeKind.Ask],
    metadata: {},
    slashCommands: [],
    disambiguation: [],
    async invoke(request, progress, history, token) {
        progress([{ kind: 'markdownContent', content: new htmlContent_js_1.MarkdownString('test') }]);
        return { metadata: { metadataKey: 'value' } };
    },
    async provideFollowups(sessionId, token) {
        return [];
    },
};
function getAgentData(id) {
    return {
        name: id,
        id: id,
        extensionId: extensions_js_1.nullExtensionDescription.identifier,
        extensionVersion: undefined,
        extensionPublisherId: '',
        publisherDisplayName: '',
        extensionDisplayName: '',
        locations: [constants_js_1.ChatAgentLocation.Chat],
        modes: [constants_js_1.ChatModeKind.Ask],
        metadata: {},
        slashCommands: [],
        disambiguation: [],
    };
}
suite('ChatService', () => {
    const testDisposables = new lifecycle_js_1.DisposableStore();
    let instantiationService;
    let testFileService;
    let chatAgentService;
    const testServices = [];
    /**
     * Ensure we wait for model disposals from all created ChatServices
     */
    function createChatService() {
        const service = testDisposables.add(instantiationService.createInstance(chatServiceImpl_js_1.ChatService));
        testServices.push(service);
        return service;
    }
    function startSessionModel(service, location = constants_js_1.ChatAgentLocation.Chat) {
        const ref = testDisposables.add(service.startSession(location));
        return ref;
    }
    async function getOrRestoreModel(service, resource) {
        const ref = await service.getOrRestoreSession(resource);
        if (!ref) {
            return undefined;
        }
        return testDisposables.add(ref).object;
    }
    setup(async () => {
        instantiationService = testDisposables.add(new instantiationServiceMock_js_1.TestInstantiationService(new serviceCollection_js_1.ServiceCollection([chatVariables_js_1.IChatVariablesService, new mockChatVariables_js_1.MockChatVariablesService()], [assignmentService_js_1.IWorkbenchAssignmentService, new nullAssignmentService_js_1.NullWorkbenchAssignmentService()], [mcpTypes_js_1.IMcpService, new testMcpService_js_1.TestMcpService()])));
        instantiationService.stub(storage_js_1.IStorageService, testDisposables.add(new workbenchTestServices_js_1.TestStorageService()));
        instantiationService.stub(log_js_1.ILogService, new log_js_1.NullLogService());
        instantiationService.stub(userDataProfile_js_1.IUserDataProfilesService, { defaultProfile: (0, userDataProfile_js_1.toUserDataProfile)('default', 'Default', uri_js_1.URI.file('/test/userdata'), uri_js_1.URI.file('/test/cache')) });
        instantiationService.stub(telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService);
        instantiationService.stub(extensions_js_1.IExtensionService, new workbenchTestServices_js_1.TestExtensionService());
        instantiationService.stub(contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService());
        instantiationService.stub(viewsService_js_1.IViewsService, new workbenchTestServices_js_1.TestExtensionService());
        instantiationService.stub(workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_1.TestContextService());
        instantiationService.stub(chatSlashCommands_js_1.IChatSlashCommandService, testDisposables.add(instantiationService.createInstance(chatSlashCommands_js_1.ChatSlashCommandService)));
        instantiationService.stub(configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService());
        instantiationService.stub(chatService_js_1.IChatService, new mockChatService_js_1.MockChatService());
        instantiationService.stub(environment_js_1.IEnvironmentService, { workspaceStorageHome: uri_js_1.URI.file('/test/path/to/workspaceStorage') });
        instantiationService.stub(lifecycle_js_2.ILifecycleService, { onWillShutdown: event_js_1.Event.None });
        instantiationService.stub(chatEditingService_js_1.IChatEditingService, new class extends (0, workbenchTestServices_js_1.mock)() {
            startOrContinueGlobalEditingSession() {
                return {
                    state: (0, observable_js_1.constObservable)('idle'),
                    requestDisablement: (0, observable_js_1.observableValue)('requestDisablement', []),
                    entries: (0, observable_js_1.constObservable)([]),
                    dispose: () => { }
                };
            }
        });
        // Configure test file service with tracking and in-memory storage
        testFileService = testDisposables.add(new workbenchTestServices_js_1.InMemoryTestFileService());
        instantiationService.stub(files_js_1.IFileService, testFileService);
        chatAgentService = testDisposables.add(instantiationService.createInstance(chatAgents_js_1.ChatAgentService));
        instantiationService.stub(chatAgents_js_1.IChatAgentService, chatAgentService);
        const agent = {
            async invoke(request, progress, history, token) {
                return {};
            },
        };
        testDisposables.add(chatAgentService.registerAgent('testAgent', { ...getAgentData('testAgent'), isDefault: true }));
        testDisposables.add(chatAgentService.registerAgent(chatAgentWithUsedContextId, getAgentData(chatAgentWithUsedContextId)));
        testDisposables.add(chatAgentService.registerAgent(chatAgentWithMarkdownId, getAgentData(chatAgentWithMarkdownId)));
        testDisposables.add(chatAgentService.registerAgentImplementation('testAgent', agent));
        chatAgentService.updateAgent('testAgent', {});
    });
    teardown(async () => {
        testDisposables.clear();
        await Promise.all(testServices.map(s => s.waitForModelDisposals()));
        testServices.length = 0;
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('retrieveSession', async () => {
        const testService = createChatService();
        // Don't add refs to testDisposables so we can control disposal
        const session1Ref = testService.startSession(constants_js_1.ChatAgentLocation.Chat);
        const session1 = session1Ref.object;
        session1.addRequest({ parts: [], text: 'request 1' }, { variables: [] }, 0);
        const session2Ref = testService.startSession(constants_js_1.ChatAgentLocation.Chat);
        const session2 = session2Ref.object;
        session2.addRequest({ parts: [], text: 'request 2' }, { variables: [] }, 0);
        // Dispose refs to trigger persistence to file service
        session1Ref.dispose();
        session2Ref.dispose();
        // Wait for async persistence to complete
        await testService.waitForModelDisposals();
        // Verify that sessions were written to the file service
        assert_1.default.strictEqual(testFileService.writeOperations.length, 2, 'Should have written 2 sessions to file service');
        const session1WriteOp = testFileService.writeOperations.find((op) => op.content.includes('request 1'));
        const session2WriteOp = testFileService.writeOperations.find((op) => op.content.includes('request 2'));
        assert_1.default.ok(session1WriteOp, 'Session 1 should have been written to file service');
        assert_1.default.ok(session2WriteOp, 'Session 2 should have been written to file service');
        // Create a new service instance to simulate app restart
        const testService2 = createChatService();
        // Retrieve sessions and verify they're loaded from file service
        const retrieved1 = await getOrRestoreModel(testService2, session1.sessionResource);
        const retrieved2 = await getOrRestoreModel(testService2, session2.sessionResource);
        assert_1.default.ok(retrieved1, 'Should retrieve session 1');
        assert_1.default.ok(retrieved2, 'Should retrieve session 2');
        assert_1.default.deepStrictEqual(retrieved1.getRequests()[0]?.message.text, 'request 1');
        assert_1.default.deepStrictEqual(retrieved2.getRequests()[0]?.message.text, 'request 2');
    });
    test('addCompleteRequest', async () => {
        const testService = createChatService();
        const modelRef = testDisposables.add(startSessionModel(testService));
        const model = modelRef.object;
        assert_1.default.strictEqual(model.getRequests().length, 0);
        await testService.addCompleteRequest(model.sessionResource, 'test request', undefined, 0, { message: 'test response' });
        assert_1.default.strictEqual(model.getRequests().length, 1);
        assert_1.default.ok(model.getRequests()[0].response);
        assert_1.default.strictEqual(model.getRequests()[0].response?.response.toString(), 'test response');
    });
    test('sendRequest fails', async () => {
        const testService = createChatService();
        const modelRef = testDisposables.add(startSessionModel(testService));
        const model = modelRef.object;
        const response = await testService.sendRequest(model.sessionResource, `@${chatAgentWithUsedContextId} test request`);
        (0, assert_1.default)(response);
        await response.responseCompletePromise;
        await (0, snapshot_js_1.assertSnapshot)(toSnapshotExportData(model));
    });
    test('history', async () => {
        const historyLengthAgent = {
            async invoke(request, progress, history, token) {
                return {
                    metadata: { historyLength: history.length }
                };
            },
        };
        testDisposables.add(chatAgentService.registerAgent('defaultAgent', { ...getAgentData('defaultAgent'), isDefault: true }));
        testDisposables.add(chatAgentService.registerAgent('agent2', getAgentData('agent2')));
        testDisposables.add(chatAgentService.registerAgentImplementation('defaultAgent', historyLengthAgent));
        testDisposables.add(chatAgentService.registerAgentImplementation('agent2', historyLengthAgent));
        const testService = createChatService();
        const modelRef = testDisposables.add(startSessionModel(testService));
        const model = modelRef.object;
        // Send a request to default agent
        const response = await testService.sendRequest(model.sessionResource, `test request`, { agentId: 'defaultAgent' });
        (0, assert_1.default)(response);
        await response.responseCompletePromise;
        assert_1.default.strictEqual(model.getRequests().length, 1);
        assert_1.default.strictEqual(model.getRequests()[0].response?.result?.metadata?.historyLength, 0);
        // Send a request to agent2- it can't see the default agent's message
        const response2 = await testService.sendRequest(model.sessionResource, `test request`, { agentId: 'agent2' });
        (0, assert_1.default)(response2);
        await response2.responseCompletePromise;
        assert_1.default.strictEqual(model.getRequests().length, 2);
        assert_1.default.strictEqual(model.getRequests()[1].response?.result?.metadata?.historyLength, 0);
        // Send a request to defaultAgent - the default agent can see agent2's message
        const response3 = await testService.sendRequest(model.sessionResource, `test request`, { agentId: 'defaultAgent' });
        (0, assert_1.default)(response3);
        await response3.responseCompletePromise;
        assert_1.default.strictEqual(model.getRequests().length, 3);
        assert_1.default.strictEqual(model.getRequests()[2].response?.result?.metadata?.historyLength, 2);
    });
    test('can serialize', async () => {
        testDisposables.add(chatAgentService.registerAgentImplementation(chatAgentWithUsedContextId, chatAgentWithUsedContext));
        chatAgentService.updateAgent(chatAgentWithUsedContextId, {});
        const testService = createChatService();
        const modelRef = testDisposables.add(startSessionModel(testService));
        const model = modelRef.object;
        assert_1.default.strictEqual(model.getRequests().length, 0);
        await (0, snapshot_js_1.assertSnapshot)(toSnapshotExportData(model));
        const response = await testService.sendRequest(model.sessionResource, `@${chatAgentWithUsedContextId} test request`);
        (0, assert_1.default)(response);
        await response.responseCompletePromise;
        assert_1.default.strictEqual(model.getRequests().length, 1);
        const response2 = await testService.sendRequest(model.sessionResource, `test request 2`);
        (0, assert_1.default)(response2);
        await response2.responseCompletePromise;
        assert_1.default.strictEqual(model.getRequests().length, 2);
        await (0, snapshot_js_1.assertSnapshot)(toSnapshotExportData(model));
    });
    test('can deserialize', async () => {
        let serializedChatData;
        testDisposables.add(chatAgentService.registerAgentImplementation(chatAgentWithUsedContextId, chatAgentWithUsedContext));
        // create the first service, send request, get response, and serialize the state
        { // serapate block to not leak variables in outer scope
            const testService = createChatService();
            const chatModel1Ref = testDisposables.add(startSessionModel(testService));
            const chatModel1 = chatModel1Ref.object;
            assert_1.default.strictEqual(chatModel1.getRequests().length, 0);
            const response = await testService.sendRequest(chatModel1.sessionResource, `@${chatAgentWithUsedContextId} test request`);
            (0, assert_1.default)(response);
            await response.responseCompletePromise;
            serializedChatData = JSON.parse(JSON.stringify(chatModel1));
        }
        // try deserializing the state into a new service
        const testService2 = createChatService();
        const chatModel2Ref = testService2.loadSessionFromContent(serializedChatData);
        (0, assert_1.default)(chatModel2Ref);
        testDisposables.add(chatModel2Ref);
        const chatModel2 = chatModel2Ref.object;
        await (0, snapshot_js_1.assertSnapshot)(toSnapshotExportData(chatModel2));
    });
    test('can deserialize with response', async () => {
        let serializedChatData;
        testDisposables.add(chatAgentService.registerAgentImplementation(chatAgentWithMarkdownId, chatAgentWithMarkdown));
        {
            const testService = createChatService();
            const chatModel1Ref = testDisposables.add(startSessionModel(testService));
            const chatModel1 = chatModel1Ref.object;
            assert_1.default.strictEqual(chatModel1.getRequests().length, 0);
            const response = await testService.sendRequest(chatModel1.sessionResource, `@${chatAgentWithUsedContextId} test request`);
            (0, assert_1.default)(response);
            await response.responseCompletePromise;
            serializedChatData = JSON.parse(JSON.stringify(chatModel1));
        }
        // try deserializing the state into a new service
        const testService2 = createChatService();
        const chatModel2Ref = testService2.loadSessionFromContent(serializedChatData);
        (0, assert_1.default)(chatModel2Ref);
        testDisposables.add(chatModel2Ref);
        const chatModel2 = chatModel2Ref.object;
        await (0, snapshot_js_1.assertSnapshot)(toSnapshotExportData(chatModel2));
    });
    test('onDidDisposeSession', async () => {
        const testService = createChatService();
        const modelRef = testService.startSession(constants_js_1.ChatAgentLocation.Chat);
        const model = modelRef.object;
        let disposed = false;
        testDisposables.add(testService.onDidDisposeSession(e => {
            for (const resource of e.sessionResource) {
                if (resource.toString() === model.sessionResource.toString()) {
                    disposed = true;
                }
            }
        }));
        modelRef.dispose();
        await testService.waitForModelDisposals();
        assert_1.default.strictEqual(disposed, true);
    });
});
function toSnapshotExportData(model) {
    const exp = model.toExport();
    return {
        ...exp,
        requests: exp.requests.map(r => {
            return {
                ...r,
                modelState: {
                    ...r.modelState,
                    completedAt: undefined
                },
                timestamp: undefined,
                requestId: undefined, // id contains a random part
                responseId: undefined, // id contains a random part
            };
        })
    };
}
