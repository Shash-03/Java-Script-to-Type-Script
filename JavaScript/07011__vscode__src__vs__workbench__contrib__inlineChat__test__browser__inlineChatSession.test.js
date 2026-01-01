"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
const assert_1 = __importDefault(require("assert"));
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const types_js_1 = require("../../../../../base/common/types.js");
const mock_js_1 = require("../../../../../base/test/common/mock.js");
const snapshot_js_1 = require("../../../../../base/test/common/snapshot.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const diffProviderFactoryService_js_1 = require("../../../../../editor/browser/widget/diffEditor/diffProviderFactoryService.js");
const editOperation_js_1 = require("../../../../../editor/common/core/editOperation.js");
const position_js_1 = require("../../../../../editor/common/core/position.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const editorWorker_js_1 = require("../../../../../editor/common/services/editorWorker.js");
const model_js_1 = require("../../../../../editor/common/services/model.js");
const testDiffProviderFactoryService_js_1 = require("../../../../../editor/test/browser/diff/testDiffProviderFactoryService.js");
const editorTestServices_js_1 = require("../../../../../editor/test/browser/editorTestServices.js");
const testCodeEditor_js_1 = require("../../../../../editor/test/browser/testCodeEditor.js");
const accessibleView_js_1 = require("../../../../../platform/accessibility/browser/accessibleView.js");
const commands_js_1 = require("../../../../../platform/commands/common/commands.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const testConfigurationService_js_1 = require("../../../../../platform/configuration/test/common/testConfigurationService.js");
const contextkey_js_1 = require("../../../../../platform/contextkey/common/contextkey.js");
const descriptors_js_1 = require("../../../../../platform/instantiation/common/descriptors.js");
const serviceCollection_js_1 = require("../../../../../platform/instantiation/common/serviceCollection.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const log_js_1 = require("../../../../../platform/log/common/log.js");
const progress_js_1 = require("../../../../../platform/progress/common/progress.js");
const telemetry_js_1 = require("../../../../../platform/telemetry/common/telemetry.js");
const telemetryUtils_js_1 = require("../../../../../platform/telemetry/common/telemetryUtils.js");
const workspace_js_1 = require("../../../../../platform/workspace/common/workspace.js");
const views_js_1 = require("../../../../common/views.js");
const assignmentService_js_1 = require("../../../../services/assignment/common/assignmentService.js");
const nullAssignmentService_js_1 = require("../../../../services/assignment/test/common/nullAssignmentService.js");
const extensions_js_1 = require("../../../../services/extensions/common/extensions.js");
const viewsService_js_1 = require("../../../../services/views/common/viewsService.js");
const workbenchTestServices_js_1 = require("../../../../test/browser/workbenchTestServices.js");
const workbenchTestServices_js_2 = require("../../../../test/common/workbenchTestServices.js");
const chat_js_1 = require("../../../chat/browser/chat.js");
const chatSessions_contribution_js_1 = require("../../../chat/browser/chatSessions/chatSessions.contribution.js");
const chatVariables_js_1 = require("../../../chat/browser/attachments/chatVariables.js");
const chatAgents_js_1 = require("../../../chat/common/participants/chatAgents.js");
const chatEditingService_js_1 = require("../../../chat/common/editing/chatEditingService.js");
const chatService_js_1 = require("../../../chat/common/chatService/chatService.js");
const chatServiceImpl_js_1 = require("../../../chat/common/chatService/chatServiceImpl.js");
const chatSessionsService_js_1 = require("../../../chat/common/chatSessionsService.js");
const chatSlashCommands_js_1 = require("../../../chat/common/participants/chatSlashCommands.js");
const chatTransferService_js_1 = require("../../../chat/common/model/chatTransferService.js");
const chatVariables_js_2 = require("../../../chat/common/attachments/chatVariables.js");
const chatWidgetHistoryService_js_1 = require("../../../chat/common/widget/chatWidgetHistoryService.js");
const constants_js_1 = require("../../../chat/common/constants.js");
const languageModels_js_1 = require("../../../chat/common/languageModels.js");
const languageModelToolsService_js_1 = require("../../../chat/common/tools/languageModelToolsService.js");
const languageModels_js_2 = require("../../../chat/test/common/languageModels.js");
const mockLanguageModelToolsService_js_1 = require("../../../chat/test/common/tools/mockLanguageModelToolsService.js");
const mcpTypes_js_1 = require("../../../mcp/common/mcpTypes.js");
const testMcpService_js_1 = require("../../../mcp/test/common/testMcpService.js");
const inlineChatSession_js_1 = require("../../browser/inlineChatSession.js");
const inlineChatSessionService_js_1 = require("../../browser/inlineChatSessionService.js");
const inlineChatSessionServiceImpl_js_1 = require("../../browser/inlineChatSessionServiceImpl.js");
const testWorkerService_js_1 = require("./testWorkerService.js");
const chatWidgetService_js_1 = require("../../../chat/browser/widget/chatWidgetService.js");
suite('InlineChatSession', function () {
    const store = new lifecycle_js_1.DisposableStore();
    let editor;
    let model;
    let instaService;
    let inlineChatSessionService;
    setup(function () {
        const contextKeyService = new mockKeybindingService_js_1.MockContextKeyService();
        const serviceCollection = new serviceCollection_js_1.ServiceCollection([configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService()], [chatVariables_js_2.IChatVariablesService, new descriptors_js_1.SyncDescriptor(chatVariables_js_1.ChatVariablesService)], [log_js_1.ILogService, new log_js_1.NullLogService()], [telemetry_js_1.ITelemetryService, telemetryUtils_js_1.NullTelemetryService], [extensions_js_1.IExtensionService, new workbenchTestServices_js_2.TestExtensionService()], [contextkey_js_1.IContextKeyService, new mockKeybindingService_js_1.MockContextKeyService()], [viewsService_js_1.IViewsService, new workbenchTestServices_js_2.TestExtensionService()], [workspace_js_1.IWorkspaceContextService, new workbenchTestServices_js_2.TestContextService()], [chatWidgetHistoryService_js_1.IChatWidgetHistoryService, new descriptors_js_1.SyncDescriptor(chatWidgetHistoryService_js_1.ChatWidgetHistoryService)], [chat_js_1.IChatWidgetService, new descriptors_js_1.SyncDescriptor(chatWidgetService_js_1.ChatWidgetService)], [chatSlashCommands_js_1.IChatSlashCommandService, new descriptors_js_1.SyncDescriptor(chatSlashCommands_js_1.ChatSlashCommandService)], [chatTransferService_js_1.IChatTransferService, new descriptors_js_1.SyncDescriptor(chatTransferService_js_1.ChatTransferService)], [chatSessionsService_js_1.IChatSessionsService, new descriptors_js_1.SyncDescriptor(chatSessions_contribution_js_1.ChatSessionsService)], [chatService_js_1.IChatService, new descriptors_js_1.SyncDescriptor(chatServiceImpl_js_1.ChatService)], [editorWorker_js_1.IEditorWorkerService, new descriptors_js_1.SyncDescriptor(testWorkerService_js_1.TestWorkerService)], [chatAgents_js_1.IChatAgentService, new descriptors_js_1.SyncDescriptor(chatAgents_js_1.ChatAgentService)], [contextkey_js_1.IContextKeyService, contextKeyService], [diffProviderFactoryService_js_1.IDiffProviderFactoryService, new descriptors_js_1.SyncDescriptor(testDiffProviderFactoryService_js_1.TestDiffProviderFactoryService)], [languageModels_js_1.ILanguageModelsService, new descriptors_js_1.SyncDescriptor(languageModels_js_2.NullLanguageModelsService)], [inlineChatSessionService_js_1.IInlineChatSessionService, new descriptors_js_1.SyncDescriptor(inlineChatSessionServiceImpl_js_1.InlineChatSessionServiceImpl)], [commands_js_1.ICommandService, new descriptors_js_1.SyncDescriptor(editorTestServices_js_1.TestCommandService)], [languageModelToolsService_js_1.ILanguageModelToolsService, new mockLanguageModelToolsService_js_1.MockLanguageModelToolsService()], [mcpTypes_js_1.IMcpService, new testMcpService_js_1.TestMcpService()], [progress_js_1.IEditorProgressService, new class extends (0, mock_js_1.mock)() {
                show(total, delay) {
                    return {
                        total() { },
                        worked(value) { },
                        done() { },
                    };
                }
            }], [chatEditingService_js_1.IChatEditingService, new class extends (0, mock_js_1.mock)() {
                constructor() {
                    super(...arguments);
                    this.editingSessionsObs = (0, observable_js_1.constObservable)([]);
                }
            }], [chat_js_1.IChatAccessibilityService, new class extends (0, mock_js_1.mock)() {
                acceptResponse(chatWidget, container, response, requestId) { }
                acceptRequest() { return undefined; }
                acceptElicitation() { }
            }], [accessibleView_js_1.IAccessibleViewService, new class extends (0, mock_js_1.mock)() {
                getOpenAriaHint(verbositySettingKey) {
                    return null;
                }
            }], [chat_js_1.IQuickChatService, new class extends (0, mock_js_1.mock)() {
            }], [configuration_js_1.IConfigurationService, new testConfigurationService_js_1.TestConfigurationService()], [views_js_1.IViewDescriptorService, new class extends (0, mock_js_1.mock)() {
                constructor() {
                    super(...arguments);
                    this.onDidChangeLocation = event_js_1.Event.None;
                }
            }], [assignmentService_js_1.IWorkbenchAssignmentService, new nullAssignmentService_js_1.NullWorkbenchAssignmentService()]);
        instaService = store.add((0, workbenchTestServices_js_1.workbenchInstantiationService)(undefined, store).createChild(serviceCollection));
        inlineChatSessionService = store.add(instaService.get(inlineChatSessionService_js_1.IInlineChatSessionService));
        store.add(instaService.get(chatSessionsService_js_1.IChatSessionsService)); // Needs to be disposed in between test runs to clear extensionPoint contribution
        store.add(instaService.get(chatService_js_1.IChatService));
        instaService.get(chatAgents_js_1.IChatAgentService).registerDynamicAgent({
            extensionId: extensions_js_1.nullExtensionDescription.identifier,
            extensionVersion: undefined,
            publisherDisplayName: '',
            extensionDisplayName: '',
            extensionPublisherId: '',
            id: 'testAgent',
            name: 'testAgent',
            isDefault: true,
            locations: [constants_js_1.ChatAgentLocation.EditorInline],
            modes: [constants_js_1.ChatModeKind.Ask],
            metadata: {},
            slashCommands: [],
            disambiguation: [],
        }, {
            async invoke() {
                return {};
            }
        });
        store.add(instaService.get(editorWorker_js_1.IEditorWorkerService));
        model = store.add(instaService.get(model_js_1.IModelService).createModel('one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\neleven', null));
        editor = store.add((0, testCodeEditor_js_1.instantiateTestCodeEditor)(instaService, model));
    });
    teardown(async function () {
        store.clear();
        await instaService.get(chatService_js_1.IChatService).waitForModelDisposals();
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
    async function makeEditAsAi(edit) {
        const session = inlineChatSessionService.getSession(editor, editor.getModel().uri);
        (0, types_js_1.assertType)(session);
        session.hunkData.ignoreTextModelNChanges = true;
        try {
            editor.executeEdits('test', Array.isArray(edit) ? edit : [edit]);
        }
        finally {
            session.hunkData.ignoreTextModelNChanges = false;
        }
        await session.hunkData.recompute({ applied: 0, sha1: 'fakeSha1' });
    }
    function makeEdit(edit) {
        editor.executeEdits('test', Array.isArray(edit) ? edit : [edit]);
    }
    test('Create, release', async function () {
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        inlineChatSessionService.releaseSession(session);
    });
    test('HunkData, info', async function () {
        const decorationCountThen = model.getAllDecorations().length;
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        assert_1.default.ok(session.textModelN === model);
        await makeEditAsAi(editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI_EDIT\n'));
        assert_1.default.strictEqual(session.hunkData.size, 1);
        let [hunk] = session.hunkData.getInfo();
        (0, types_js_1.assertType)(hunk);
        assert_1.default.ok(!session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        assert_1.default.strictEqual(hunk.getState(), inlineChatSession_js_1.HunkState.Pending);
        assert_1.default.ok(hunk.getRangesN()[0].equalsRange({ startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 8 }));
        await makeEditAsAi(editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 3), 'foobar'));
        [hunk] = session.hunkData.getInfo();
        assert_1.default.ok(hunk.getRangesN()[0].equalsRange({ startLineNumber: 1, startColumn: 1, endLineNumber: 1, endColumn: 14 }));
        inlineChatSessionService.releaseSession(session);
        assert_1.default.strictEqual(model.getAllDecorations().length, decorationCountThen); // no leaked decorations!
    });
    test('HunkData, accept', async function () {
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI_EDIT\n'), editOperation_js_1.EditOperation.insert(new position_js_1.Position(10, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 2);
        assert_1.default.ok(!session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        for (const hunk of session.hunkData.getInfo()) {
            (0, types_js_1.assertType)(hunk);
            assert_1.default.strictEqual(hunk.getState(), inlineChatSession_js_1.HunkState.Pending);
            hunk.acceptChanges();
            assert_1.default.strictEqual(hunk.getState(), inlineChatSession_js_1.HunkState.Accepted);
        }
        assert_1.default.strictEqual(session.textModel0.getValue(), session.textModelN.getValue());
        inlineChatSessionService.releaseSession(session);
    });
    test('HunkData, reject', async function () {
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI_EDIT\n'), editOperation_js_1.EditOperation.insert(new position_js_1.Position(10, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 2);
        assert_1.default.ok(!session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        for (const hunk of session.hunkData.getInfo()) {
            (0, types_js_1.assertType)(hunk);
            assert_1.default.strictEqual(hunk.getState(), inlineChatSession_js_1.HunkState.Pending);
            hunk.discardChanges();
            assert_1.default.strictEqual(hunk.getState(), inlineChatSession_js_1.HunkState.Rejected);
        }
        assert_1.default.strictEqual(session.textModel0.getValue(), session.textModelN.getValue());
        inlineChatSessionService.releaseSession(session);
    });
    test('HunkData, N rounds', async function () {
        model.setValue('one\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\neleven\ntwelwe\nthirteen\nfourteen\nfifteen\nsixteen\nseventeen\neighteen\nnineteen\n');
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        assert_1.default.ok(session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        assert_1.default.strictEqual(session.hunkData.size, 0);
        // ROUND #1
        await makeEditAsAi([
            editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI1'),
            editOperation_js_1.EditOperation.insert(new position_js_1.Position(4, 1), 'AI2'),
            editOperation_js_1.EditOperation.insert(new position_js_1.Position(19, 1), 'AI3')
        ]);
        assert_1.default.strictEqual(session.hunkData.size, 2); // AI1, AI2 are merged into one hunk, AI3 is a separate hunk
        let [first, second] = session.hunkData.getInfo();
        assert_1.default.ok(model.getValueInRange(first.getRangesN()[0]).includes('AI1'));
        assert_1.default.ok(model.getValueInRange(first.getRangesN()[0]).includes('AI2'));
        assert_1.default.ok(model.getValueInRange(second.getRangesN()[0]).includes('AI3'));
        assert_1.default.ok(!session.textModel0.getValueInRange(first.getRangesN()[0]).includes('AI1'));
        assert_1.default.ok(!session.textModel0.getValueInRange(first.getRangesN()[0]).includes('AI2'));
        assert_1.default.ok(!session.textModel0.getValueInRange(second.getRangesN()[0]).includes('AI3'));
        first.acceptChanges();
        assert_1.default.ok(session.textModel0.getValueInRange(first.getRangesN()[0]).includes('AI1'));
        assert_1.default.ok(session.textModel0.getValueInRange(first.getRangesN()[0]).includes('AI2'));
        assert_1.default.ok(!session.textModel0.getValueInRange(second.getRangesN()[0]).includes('AI3'));
        // ROUND #2
        await makeEditAsAi([
            editOperation_js_1.EditOperation.insert(new position_js_1.Position(7, 1), 'AI4'),
        ]);
        assert_1.default.strictEqual(session.hunkData.size, 2);
        [first, second] = session.hunkData.getInfo();
        assert_1.default.ok(model.getValueInRange(first.getRangesN()[0]).includes('AI4')); // the new hunk (in line-order)
        assert_1.default.ok(model.getValueInRange(second.getRangesN()[0]).includes('AI3')); // the previous hunk remains
        inlineChatSessionService.releaseSession(session);
    });
    test('HunkData, (mirror) edit before', async function () {
        const lines = ['one', 'two', 'three'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI WAS HERE\n')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI WAS HERE', 'three'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), lines.join('\n'));
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(1, 1, 1, 4), 'ONE')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['ONE', 'two', 'AI WAS HERE', 'three'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['ONE', 'two', 'three'].join('\n'));
    });
    test('HunkData, (mirror) edit after', async function () {
        const lines = ['one', 'two', 'three', 'four', 'five'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        const [hunk] = session.hunkData.getInfo();
        makeEdit([editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'USER1')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['USER1one', 'two', 'AI_EDIT', 'three', 'four', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['USER1one', 'two', 'three', 'four', 'five'].join('\n'));
        makeEdit([editOperation_js_1.EditOperation.insert(new position_js_1.Position(5, 1), 'USER2')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['USER1one', 'two', 'AI_EDIT', 'three', 'USER2four', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['USER1one', 'two', 'three', 'USER2four', 'five'].join('\n'));
        hunk.acceptChanges();
        assert_1.default.strictEqual(session.textModelN.getValue(), ['USER1one', 'two', 'AI_EDIT', 'three', 'USER2four', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['USER1one', 'two', 'AI_EDIT', 'three', 'USER2four', 'five'].join('\n'));
    });
    test('HunkData, (mirror) edit inside ', async function () {
        const lines = ['one', 'two', 'three'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI WAS HERE\n')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI WAS HERE', 'three'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), lines.join('\n'));
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(3, 4, 3, 7), 'wwaaassss')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI wwaaassss HERE', 'three'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three'].join('\n'));
    });
    test('HunkData, (mirror) edit after dicard ', async function () {
        const lines = ['one', 'two', 'three'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI WAS HERE\n')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI WAS HERE', 'three'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), lines.join('\n'));
        assert_1.default.strictEqual(session.hunkData.size, 1);
        const [hunk] = session.hunkData.getInfo();
        hunk.discardChanges();
        assert_1.default.strictEqual(session.textModelN.getValue(), lines.join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), lines.join('\n'));
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(3, 4, 3, 6), '3333')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'thr3333'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'thr3333'].join('\n'));
    });
    test('HunkData, (mirror) edit after, multi turn', async function () {
        const lines = ['one', 'two', 'three', 'four', 'five'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        makeEdit([editOperation_js_1.EditOperation.insert(new position_js_1.Position(5, 1), 'FOO')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI_EDIT', 'three', 'FOOfour', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'five'].join('\n'));
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(2, 4), ' zwei')]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two zwei', 'AI_EDIT', 'three', 'FOOfour', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'five'].join('\n'));
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(6, 3, 6, 5), 'vefivefi')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two zwei', 'AI_EDIT', 'three', 'FOOfour', 'fivefivefi'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'fivefivefi'].join('\n'));
    });
    test('HunkData, (mirror) edit after, multi turn 2', async function () {
        const lines = ['one', 'two', 'three', 'four', 'five'];
        model.setValue(lines.join('\n'));
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(3, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        makeEdit([editOperation_js_1.EditOperation.insert(new position_js_1.Position(5, 1), 'FOO')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'two', 'AI_EDIT', 'three', 'FOOfour', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'five'].join('\n'));
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(2, 4), 'zwei')]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'twozwei', 'AI_EDIT', 'three', 'FOOfour', 'five'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'five'].join('\n'));
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(6, 3, 6, 5), 'vefivefi')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), ['one', 'twozwei', 'AI_EDIT', 'three', 'FOOfour', 'fivefivefi'].join('\n'));
        assert_1.default.strictEqual(session.textModel0.getValue(), ['one', 'two', 'three', 'FOOfour', 'fivefivefi'].join('\n'));
        session.hunkData.getInfo()[0].acceptChanges();
        assert_1.default.strictEqual(session.textModelN.getValue(), session.textModel0.getValue());
        makeEdit([editOperation_js_1.EditOperation.replace(new range_js_1.Range(1, 1, 1, 1), 'done')]);
        assert_1.default.strictEqual(session.textModelN.getValue(), session.textModel0.getValue());
    });
    test('HunkData, accept, discardAll', async function () {
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI_EDIT\n'), editOperation_js_1.EditOperation.insert(new position_js_1.Position(10, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 2);
        assert_1.default.ok(!session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        const textModeNNow = session.textModelN.getValue();
        session.hunkData.getInfo()[0].acceptChanges();
        assert_1.default.strictEqual(textModeNNow, session.textModelN.getValue());
        session.hunkData.discardAll(); // all remaining
        assert_1.default.strictEqual(session.textModelN.getValue(), 'AI_EDIT\none\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\neleven');
        assert_1.default.strictEqual(session.textModelN.getValue(), session.textModel0.getValue());
        inlineChatSessionService.releaseSession(session);
    });
    test('HunkData, discardAll return undo edits', async function () {
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.insert(new position_js_1.Position(1, 1), 'AI_EDIT\n'), editOperation_js_1.EditOperation.insert(new position_js_1.Position(10, 1), 'AI_EDIT\n')]);
        assert_1.default.strictEqual(session.hunkData.size, 2);
        assert_1.default.ok(!session.textModel0.equalsTextBuffer(session.textModelN.getTextBuffer()));
        const textModeNNow = session.textModelN.getValue();
        session.hunkData.getInfo()[0].acceptChanges();
        assert_1.default.strictEqual(textModeNNow, session.textModelN.getValue());
        const undoEdits = session.hunkData.discardAll(); // all remaining
        assert_1.default.strictEqual(session.textModelN.getValue(), 'AI_EDIT\none\ntwo\nthree\nfour\nfive\nsix\nseven\neight\nnine\nten\neleven');
        assert_1.default.strictEqual(session.textModelN.getValue(), session.textModel0.getValue());
        // undo the discards
        session.textModelN.pushEditOperations(null, undoEdits, () => null);
        assert_1.default.strictEqual(textModeNNow, session.textModelN.getValue());
        inlineChatSessionService.releaseSession(session);
    });
    test('Pressing Escape after inline chat errored with "response filtered" leaves document dirty #7764', async function () {
        const origValue = `class Foo {
	private onError(error: string): void {
		if (/The request timed out|The network connection was lost/i.test(error)) {
			return;
		}

		error = error.replace(/See https:\/\/github\.com\/Squirrel\/Squirrel\.Mac\/issues\/182 for more information/, 'This might mean the application was put on quarantine by macOS. See [this link](https://github.com/microsoft/vscode/issues/7426#issuecomment-425093469) for more information');

		this.notificationService.notify({
			severity: Severity.Error,
			message: error,
			source: nls.localize('update service', "Update Service"),
		});
	}
}`;
        model.setValue(origValue);
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        const fakeRequest = new class extends (0, mock_js_1.mock)() {
            get id() { return 'one'; }
        };
        session.markModelVersion(fakeRequest);
        assert_1.default.strictEqual(editor.getModel().getLineCount(), 15);
        await makeEditAsAi([editOperation_js_1.EditOperation.replace(new range_js_1.Range(7, 1, 7, Number.MAX_SAFE_INTEGER), `error = error.replace(
			/See https:\/\/github\.com\/Squirrel\/Squirrel\.Mac\/issues\/182 for more information/,
			'This might mean the application was put on quarantine by macOS. See [this link](https://github.com/microsoft/vscode/issues/7426#issuecomment-425093469) for more information'
		);`)]);
        assert_1.default.strictEqual(editor.getModel().getLineCount(), 18);
        // called when a response errors out
        await session.undoChangesUntil(fakeRequest.id);
        await session.hunkData.recompute({ applied: 0, sha1: 'fakeSha1' }, undefined);
        assert_1.default.strictEqual(editor.getModel().getValue(), origValue);
        session.hunkData.discardAll(); // called when dimissing the session
        assert_1.default.strictEqual(editor.getModel().getValue(), origValue);
    });
    test('Apply Code\'s preview should be easier to undo/esc #7537', async function () {
        model.setValue(`export function fib(n) {
	if (n <= 0) return 0;
	if (n === 1) return 0;
	if (n === 2) return 1;
	return fib(n - 1) + fib(n - 2);
}`);
        const session = await inlineChatSessionService.createSession(editor, {}, cancellation_js_1.CancellationToken.None);
        (0, types_js_1.assertType)(session);
        await makeEditAsAi([editOperation_js_1.EditOperation.replace(new range_js_1.Range(5, 1, 6, Number.MAX_SAFE_INTEGER), `
	let a = 0, b = 1, c;
	for (let i = 3; i <= n; i++) {
		c = a + b;
		a = b;
		b = c;
	}
	return b;
}`)]);
        assert_1.default.strictEqual(session.hunkData.size, 1);
        assert_1.default.strictEqual(session.hunkData.pending, 1);
        assert_1.default.ok(session.hunkData.getInfo().every(d => d.getState() === inlineChatSession_js_1.HunkState.Pending));
        await (0, snapshot_js_1.assertSnapshot)(editor.getModel().getValue(), { name: '1' });
        await model.undo();
        await (0, snapshot_js_1.assertSnapshot)(editor.getModel().getValue(), { name: '2' });
        // overlapping edits (even UNDO) mark edits as accepted
        assert_1.default.strictEqual(session.hunkData.size, 1);
        assert_1.default.strictEqual(session.hunkData.pending, 0);
        assert_1.default.ok(session.hunkData.getInfo().every(d => d.getState() === inlineChatSession_js_1.HunkState.Accepted));
        // no further change when discarding
        session.hunkData.discardAll(); // CANCEL
        await (0, snapshot_js_1.assertSnapshot)(editor.getModel().getValue(), { name: '2' });
    });
});
