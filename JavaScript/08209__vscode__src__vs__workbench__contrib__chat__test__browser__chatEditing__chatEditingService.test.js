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
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../../base/common/resources.js");
const types_js_1 = require("../../../../../../base/common/types.js");
const uri_js_1 = require("../../../../../../base/common/uri.js");
const mock_js_1 = require("../../../../../../base/test/common/mock.js");
const timeTravelScheduler_js_1 = require("../../../../../../base/test/common/timeTravelScheduler.js");
const utils_js_1 = require("../../../../../../base/test/common/utils.js");
const editOperation_js_1 = require("../../../../../../editor/common/core/editOperation.js");
const position_js_1 = require("../../../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../../../editor/common/core/range.js");
const editorWorker_js_1 = require("../../../../../../editor/common/services/editorWorker.js");
const model_js_1 = require("../../../../../../editor/common/services/model.js");
const resolverService_js_1 = require("../../../../../../editor/common/services/resolverService.js");
const descriptors_js_1 = require("../../../../../../platform/instantiation/common/descriptors.js");
const serviceCollection_js_1 = require("../../../../../../platform/instantiation/common/serviceCollection.js");
const assignmentService_js_1 = require("../../../../../services/assignment/common/assignmentService.js");
const nullAssignmentService_js_1 = require("../../../../../services/assignment/test/common/nullAssignmentService.js");
const extensions_js_1 = require("../../../../../services/extensions/common/extensions.js");
const workbenchTestServices_js_1 = require("../../../../../test/browser/workbenchTestServices.js");
const testWorkerService_js_1 = require("../../../../inlineChat/test/browser/testWorkerService.js");
const mcpTypes_js_1 = require("../../../../mcp/common/mcpTypes.js");
const testMcpService_js_1 = require("../../../../mcp/test/common/testMcpService.js");
const multiDiffSourceResolverService_js_1 = require("../../../../multiDiffEditor/browser/multiDiffSourceResolverService.js");
const notebookService_js_1 = require("../../../../notebook/common/notebookService.js");
const chatEditingServiceImpl_js_1 = require("../../../browser/chatEditing/chatEditingServiceImpl.js");
const chatSessions_contribution_js_1 = require("../../../browser/chatSessions/chatSessions.contribution.js");
const chatAgents_js_1 = require("../../../common/participants/chatAgents.js");
const chatEditingService_js_1 = require("../../../common/editing/chatEditingService.js");
const chatService_js_1 = require("../../../common/chatService/chatService.js");
const chatServiceImpl_js_1 = require("../../../common/chatService/chatServiceImpl.js");
const chatSessionsService_js_1 = require("../../../common/chatSessionsService.js");
const chatSlashCommands_js_1 = require("../../../common/participants/chatSlashCommands.js");
const chatTransferService_js_1 = require("../../../common/model/chatTransferService.js");
const chatVariables_js_1 = require("../../../common/attachments/chatVariables.js");
const constants_js_1 = require("../../../common/constants.js");
const languageModels_js_1 = require("../../../common/languageModels.js");
const languageModels_js_2 = require("../../common/languageModels.js");
const mockChatVariables_js_1 = require("../../common/mockChatVariables.js");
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
suite('ChatEditingService', function () {
    const store = new lifecycle_js_1.DisposableStore();
    let editingService;
    let chatService;
    let textModelService;
    setup(function () {
        const collection = new serviceCollection_js_1.ServiceCollection();
        collection.set(assignmentService_js_1.IWorkbenchAssignmentService, new nullAssignmentService_js_1.NullWorkbenchAssignmentService());
        collection.set(chatAgents_js_1.IChatAgentService, new descriptors_js_1.SyncDescriptor(chatAgents_js_1.ChatAgentService));
        collection.set(chatVariables_js_1.IChatVariablesService, new mockChatVariables_js_1.MockChatVariablesService());
        collection.set(chatSlashCommands_js_1.IChatSlashCommandService, new class extends (0, mock_js_1.mock)() {
        });
        collection.set(chatTransferService_js_1.IChatTransferService, new descriptors_js_1.SyncDescriptor(chatTransferService_js_1.ChatTransferService));
        collection.set(chatSessionsService_js_1.IChatSessionsService, new descriptors_js_1.SyncDescriptor(chatSessions_contribution_js_1.ChatSessionsService));
        collection.set(chatEditingService_js_1.IChatEditingService, new descriptors_js_1.SyncDescriptor(chatEditingServiceImpl_js_1.ChatEditingService));
        collection.set(editorWorker_js_1.IEditorWorkerService, new descriptors_js_1.SyncDescriptor(testWorkerService_js_1.TestWorkerService));
        collection.set(chatService_js_1.IChatService, new descriptors_js_1.SyncDescriptor(chatServiceImpl_js_1.ChatService));
        collection.set(mcpTypes_js_1.IMcpService, new testMcpService_js_1.TestMcpService());
        collection.set(languageModels_js_1.ILanguageModelsService, new descriptors_js_1.SyncDescriptor(languageModels_js_2.NullLanguageModelsService));
        collection.set(multiDiffSourceResolverService_js_1.IMultiDiffSourceResolverService, new class extends (0, mock_js_1.mock)() {
            registerResolver(_resolver) {
                return lifecycle_js_1.Disposable.None;
            }
        });
        collection.set(notebookService_js_1.INotebookService, new class extends (0, mock_js_1.mock)() {
            getNotebookTextModel(_uri) {
                return undefined;
            }
            hasSupportedNotebooks(_resource) {
                return false;
            }
        });
        const insta = store.add(store.add((0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, store)).createChild(collection));
        store.add(insta.get(editorWorker_js_1.IEditorWorkerService));
        const value = insta.get(chatEditingService_js_1.IChatEditingService);
        assert_1.default.ok(value instanceof chatEditingServiceImpl_js_1.ChatEditingService);
        editingService = value;
        chatService = insta.get(chatService_js_1.IChatService);
        store.add(insta.get(chatSessionsService_js_1.IChatSessionsService)); // Needs to be disposed in between test runs to clear extensionPoint contribution
        store.add(chatService);
        chatService.setSaveModelsEnabled(false);
        const chatAgentService = insta.get(chatAgents_js_1.IChatAgentService);
        const agent = {
            async invoke(request, progress, history, token) {
                return {};
            },
        };
        store.add(chatAgentService.registerAgent('testAgent', { ...getAgentData('testAgent'), isDefault: true }));
        store.add(chatAgentService.registerAgentImplementation('testAgent', agent));
        textModelService = insta.get(resolverService_js_1.ITextModelService);
        const modelService = insta.get(model_js_1.IModelService);
        store.add(textModelService.registerTextModelContentProvider('test', {
            async provideTextContent(resource) {
                return store.add(modelService.createModel(resource.path.repeat(10), null, resource, false));
            },
        }));
    });
    teardown(async () => {
        store.clear();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    test('create session', async function () {
        assert_1.default.ok(editingService);
        const modelRef = chatService.startSession(constants_js_1.ChatAgentLocation.EditorInline);
        const model = modelRef.object;
        const session = editingService.createEditingSession(model, true);
        assert_1.default.strictEqual(session.chatSessionResource.toString(), model.sessionResource.toString());
        assert_1.default.strictEqual(session.isGlobalEditingSession, true);
        await (0, utils_js_1.assertThrowsAsync)(async () => {
            // DUPE not allowed
            editingService.createEditingSession(model);
        });
        session.dispose();
        modelRef.dispose();
    });
    test('create session, file entry & isCurrentlyBeingModifiedBy', async function () {
        assert_1.default.ok(editingService);
        const uri = uri_js_1.URI.from({ scheme: 'test', path: 'HelloWorld' });
        const modelRef = store.add(chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
        const model = modelRef.object;
        const session = model.editingSession;
        if (!session) {
            assert_1.default.fail('session not created');
        }
        const chatRequest = model?.addRequest({ text: '', parts: [] }, { variables: [] }, 0);
        (0, types_js_1.assertType)(chatRequest.response);
        chatRequest.response.updateContent({ kind: 'textEdit', uri, edits: [], done: false });
        chatRequest.response.updateContent({ kind: 'textEdit', uri, edits: [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'FarBoo\n' }], done: false });
        chatRequest.response.updateContent({ kind: 'textEdit', uri, edits: [], done: true });
        const entry = await (0, observable_js_1.waitForState)(session.entries.map(value => value.find(a => (0, resources_js_1.isEqual)(a.modifiedURI, uri))));
        assert_1.default.ok((0, resources_js_1.isEqual)(entry.modifiedURI, uri));
        await (0, observable_js_1.waitForState)(entry.isCurrentlyBeingModifiedBy.map(value => value === chatRequest.response));
        assert_1.default.ok(entry.isCurrentlyBeingModifiedBy.get()?.responseModel === chatRequest.response);
        const unset = (0, observable_js_1.waitForState)(entry.isCurrentlyBeingModifiedBy.map(res => res === undefined));
        chatRequest.response.complete();
        await unset;
        await entry.reject();
    });
    async function idleAfterEdit(session, model, uri, edits) {
        const isStreaming = (0, observable_js_1.waitForState)(session.state.map(s => s === chatEditingService_js_1.ChatEditingSessionState.StreamingEdits), Boolean);
        const chatRequest = model.addRequest({ text: '', parts: [] }, { variables: [] }, 0);
        (0, types_js_1.assertType)(chatRequest.response);
        chatRequest.response.updateContent({ kind: 'textEdit', uri, edits, done: true });
        const entry = await (0, observable_js_1.waitForState)(session.entries.map(value => value.find(a => (0, resources_js_1.isEqual)(a.modifiedURI, uri))));
        assert_1.default.ok((0, resources_js_1.isEqual)(entry.modifiedURI, uri));
        chatRequest.response.complete();
        await isStreaming;
        const isIdle = (0, observable_js_1.waitForState)(session.state.map(s => s === chatEditingService_js_1.ChatEditingSessionState.Idle), Boolean);
        await isIdle;
        return entry;
    }
    test('mirror typing outside -> accept', async function () {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            assert_1.default.ok(editingService);
            const uri = uri_js_1.URI.from({ scheme: 'test', path: 'abc\n' });
            const modelRef = store.add(chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
            const model = modelRef.object;
            const session = model.editingSession;
            (0, types_js_1.assertType)(session, 'session not created');
            const entry = await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'FarBoo\n' }]);
            const original = store.add(await textModelService.createModelReference(entry.originalURI)).object.textEditorModel;
            const modified = store.add(await textModelService.createModelReference(entry.modifiedURI)).object.textEditorModel;
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Modified);
            assert_1.default.strictEqual(original.getValue(), 'abc\n'.repeat(10));
            assert_1.default.strictEqual(modified.getValue(), 'FarBoo\n' + 'abc\n'.repeat(10));
            modified.pushEditOperations(null, [editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'USER_TYPE\n')], () => null);
            assert_1.default.ok(modified.getValue().includes('USER_TYPE'));
            assert_1.default.ok(original.getValue().includes('USER_TYPE'));
            await entry.accept();
            assert_1.default.strictEqual(modified.getValue(), original.getValue());
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Accepted);
            assert_1.default.ok(modified.getValue().includes('FarBoo'));
            assert_1.default.ok(original.getValue().includes('FarBoo'));
        });
    });
    test('mirror typing outside -> reject', async function () {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            assert_1.default.ok(editingService);
            const uri = uri_js_1.URI.from({ scheme: 'test', path: 'abc\n' });
            const modelRef = store.add(chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
            const model = modelRef.object;
            const session = model.editingSession;
            (0, types_js_1.assertType)(session, 'session not created');
            const entry = await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'FarBoo\n' }]);
            const original = store.add(await textModelService.createModelReference(entry.originalURI)).object.textEditorModel;
            const modified = store.add(await textModelService.createModelReference(entry.modifiedURI)).object.textEditorModel;
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Modified);
            assert_1.default.strictEqual(original.getValue(), 'abc\n'.repeat(10));
            assert_1.default.strictEqual(modified.getValue(), 'FarBoo\n' + 'abc\n'.repeat(10));
            modified.pushEditOperations(null, [editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'USER_TYPE\n')], () => null);
            assert_1.default.ok(modified.getValue().includes('USER_TYPE'));
            assert_1.default.ok(original.getValue().includes('USER_TYPE'));
            await entry.reject();
            assert_1.default.strictEqual(modified.getValue(), original.getValue());
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Rejected);
            assert_1.default.ok(!modified.getValue().includes('FarBoo'));
            assert_1.default.ok(!original.getValue().includes('FarBoo'));
        });
    });
    test('NO mirror typing inside -> accept', async function () {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            assert_1.default.ok(editingService);
            const uri = uri_js_1.URI.from({ scheme: 'test', path: 'abc\n' });
            const modelRef = store.add(chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
            const model = modelRef.object;
            const session = model.editingSession;
            (0, types_js_1.assertType)(session, 'session not created');
            const entry = await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'FarBoo\n' }]);
            const original = store.add(await textModelService.createModelReference(entry.originalURI)).object.textEditorModel;
            const modified = store.add(await textModelService.createModelReference(entry.modifiedURI)).object.textEditorModel;
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Modified);
            assert_1.default.strictEqual(original.getValue(), 'abc\n'.repeat(10));
            assert_1.default.strictEqual(modified.getValue(), 'FarBoo\n' + 'abc\n'.repeat(10));
            modified.pushEditOperations(null, [editOperation_js_1.EditOperation.replace(new range_js_1.Range(1, 2, 1, 7), 'ooBar')], () => null);
            assert_1.default.ok(modified.getValue().includes('FooBar'));
            assert_1.default.ok(!original.getValue().includes('FooBar')); // typed in the AI edits, DO NOT transpose
            await entry.accept();
            assert_1.default.strictEqual(modified.getValue(), original.getValue());
            assert_1.default.strictEqual(entry.state.get(), chatEditingService_js_1.ModifiedFileEntryState.Accepted);
            assert_1.default.ok(modified.getValue().includes('FooBar'));
            assert_1.default.ok(original.getValue().includes('FooBar'));
        });
    });
    test('ChatEditingService merges text edits it shouldn\'t merge, #272679', async function () {
        return (0, timeTravelScheduler_js_1.runWithFakedTimers)({}, async () => {
            assert_1.default.ok(editingService);
            const uri = uri_js_1.URI.from({ scheme: 'test', path: 'abc' });
            const modified = store.add(await textModelService.createModelReference(uri)).object.textEditorModel;
            const modelRef = store.add(chatService.startSession(constants_js_1.ChatAgentLocation.Chat));
            const model = modelRef.object;
            const session = model.editingSession;
            (0, types_js_1.assertType)(session, 'session not created');
            modified.setValue('');
            await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'a' }, { range: new range_js_1.Range(1, 1, 1, 1), text: 'b' }]);
            assert_1.default.strictEqual(modified.getValue(), 'ab');
            modified.setValue('');
            await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'a' }]);
            await idleAfterEdit(session, model, uri, [{ range: new range_js_1.Range(1, 1, 1, 1), text: 'b' }]);
            assert_1.default.strictEqual(modified.getValue(), 'ba');
        });
    });
});
