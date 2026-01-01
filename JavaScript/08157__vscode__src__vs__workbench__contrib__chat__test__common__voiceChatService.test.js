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
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const utils_js_1 = require("../../../../../base/test/common/utils.js");
const mockKeybindingService_js_1 = require("../../../../../platform/keybinding/test/common/mockKeybindingService.js");
const extensions_js_1 = require("../../../../services/extensions/common/extensions.js");
const speechService_js_1 = require("../../../speech/common/speechService.js");
const constants_js_1 = require("../../common/constants.js");
const voiceChatService_js_1 = require("../../common/voiceChatService.js");
suite('VoiceChat', () => {
    class TestChatAgentCommand {
        constructor(name, description) {
            this.name = name;
            this.description = description;
        }
    }
    class TestChatAgent {
        constructor(id, slashCommands) {
            this.id = id;
            this.slashCommands = slashCommands;
            this.extensionId = extensions_js_1.nullExtensionDescription.identifier;
            this.extensionVersion = undefined;
            this.extensionPublisher = '';
            this.extensionDisplayName = '';
            this.extensionPublisherId = '';
            this.locations = [constants_js_1.ChatAgentLocation.Chat];
            this.modes = [constants_js_1.ChatModeKind.Ask];
            this.disambiguation = [];
            this.metadata = {};
            this.name = id;
        }
        provideFollowups(request, result, history, token) {
            throw new Error('Method not implemented.');
        }
        setRequestTools(requestId, tools) {
        }
        invoke(request, progress, history, token) { throw new Error('Method not implemented.'); }
    }
    const agents = [
        new TestChatAgent('workspace', [
            new TestChatAgentCommand('fix', 'fix'),
            new TestChatAgentCommand('explain', 'explain')
        ]),
        new TestChatAgent('vscode', [
            new TestChatAgentCommand('search', 'search')
        ]),
    ];
    class TestChatAgentService {
        constructor() {
            this.onDidChangeAgents = event_js_1.Event.None;
            this.hasToolsAgent = false;
        }
        registerAgentImplementation(id, agent) { throw new Error(); }
        registerDynamicAgent(data, agentImpl) { throw new Error('Method not implemented.'); }
        invokeAgent(id, request, progress, history, token) { throw new Error(); }
        setRequestTools(agent, requestId, tools) { }
        getFollowups(id, request, result, history, token) { throw new Error(); }
        getActivatedAgents() { return agents; }
        getAgents() { return agents; }
        getDefaultAgent() { throw new Error(); }
        getContributedDefaultAgent() { throw new Error(); }
        registerAgent(id, data) { throw new Error('Method not implemented.'); }
        getAgent(id) { throw new Error('Method not implemented.'); }
        getAgentsByName(name) { throw new Error('Method not implemented.'); }
        updateAgent(id, updateMetadata) { throw new Error('Method not implemented.'); }
        getAgentByFullyQualifiedId(id) { throw new Error('Method not implemented.'); }
        registerAgentCompletionProvider(id, provider) { throw new Error('Method not implemented.'); }
        getAgentCompletionItems(id, query, token) { throw new Error('Method not implemented.'); }
        agentHasDupeName(id) { throw new Error('Method not implemented.'); }
        getChatTitle(id, history, token) { throw new Error('Method not implemented.'); }
        getChatSummary(id, history, token) { throw new Error('Method not implemented.'); }
        hasChatParticipantDetectionProviders() {
            throw new Error('Method not implemented.');
        }
        registerChatParticipantDetectionProvider(handle, provider) {
            throw new Error('Method not implemented.');
        }
        detectAgentOrCommand(request, history, options, token) {
            throw new Error('Method not implemented.');
        }
    }
    class TestSpeechService {
        constructor() {
            this.onDidChangeHasSpeechProvider = event_js_1.Event.None;
            this.hasSpeechProvider = true;
            this.hasActiveSpeechToTextSession = false;
            this.hasActiveTextToSpeechSession = false;
            this.hasActiveKeywordRecognition = false;
            this.onDidStartSpeechToTextSession = event_js_1.Event.None;
            this.onDidEndSpeechToTextSession = event_js_1.Event.None;
            this.onDidStartTextToSpeechSession = event_js_1.Event.None;
            this.onDidEndTextToSpeechSession = event_js_1.Event.None;
            this.onDidStartKeywordRecognition = event_js_1.Event.None;
            this.onDidEndKeywordRecognition = event_js_1.Event.None;
        }
        registerSpeechProvider(identifier, provider) { throw new Error('Method not implemented.'); }
        async createSpeechToTextSession(token) {
            return {
                onDidChange: emitter.event
            };
        }
        async createTextToSpeechSession(token) {
            return {
                onDidChange: event_js_1.Event.None,
                synthesize: async () => { }
            };
        }
        recognizeKeyword(token) { throw new Error('Method not implemented.'); }
    }
    const disposables = new lifecycle_js_1.DisposableStore();
    let emitter;
    let service;
    let event;
    async function createSession(options) {
        const cts = new cancellation_js_1.CancellationTokenSource();
        disposables.add((0, lifecycle_js_1.toDisposable)(() => cts.dispose(true)));
        const session = await service.createVoiceChatSession(cts.token, options);
        disposables.add(session.onDidChange(e => {
            event = e;
        }));
    }
    setup(() => {
        emitter = disposables.add(new event_js_1.Emitter());
        service = disposables.add(new voiceChatService_js_1.VoiceChatService(new TestSpeechService(), new TestChatAgentService(), new mockKeybindingService_js_1.MockContextKeyService()));
    });
    teardown(() => {
        disposables.clear();
    });
    test('Agent and slash command detection (useAgents: false)', async () => {
        await testAgentsAndSlashCommandsDetection({ usesAgents: false, model: {} });
    });
    test('Agent and slash command detection (useAgents: true)', async () => {
        await testAgentsAndSlashCommandsDetection({ usesAgents: true, model: {} });
    });
    async function testAgentsAndSlashCommandsDetection(options) {
        // Nothing to detect
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Started });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Started);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'Hello' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, 'Hello');
        assert_1.default.strictEqual(event?.waitingForInput, undefined);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'Hello World' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, 'Hello World');
        assert_1.default.strictEqual(event?.waitingForInput, undefined);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'Hello World' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, 'Hello World');
        assert_1.default.strictEqual(event?.waitingForInput, undefined);
        // Agent
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, 'At');
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace' : 'At workspace');
        assert_1.default.strictEqual(event?.waitingForInput, options.usesAgents);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'at workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace' : 'at workspace');
        assert_1.default.strictEqual(event?.waitingForInput, options.usesAgents);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At workspace help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At workspace help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        // Agent with punctuation
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace, help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At workspace, help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace, help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At workspace, help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At Workspace. help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At Workspace. help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At Workspace. help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace help' : 'At Workspace. help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        // Slash Command
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'Slash fix' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace /fix' : '/fix');
        assert_1.default.strictEqual(event?.waitingForInput, true);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'Slash fix' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace /fix' : '/fix');
        assert_1.default.strictEqual(event?.waitingForInput, true);
        // Agent + Slash Command
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At code slash search help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code slash search help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At code slash search help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code slash search help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        // Agent + Slash Command with punctuation
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At code, slash search, help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code, slash search, help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At code, slash search, help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code, slash search, help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At code. slash, search help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code. slash, search help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At code. slash search, help' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@vscode /search help' : 'At code. slash search, help');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        // Agent not detected twice
        await createSession(options);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace, for at workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace for at workspace' : 'At workspace, for at workspace');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace, for at workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, options.usesAgents ? '@workspace for at workspace' : 'At workspace, for at workspace');
        assert_1.default.strictEqual(event?.waitingForInput, false);
        // Slash command detected after agent recognized
        if (options.usesAgents) {
            await createSession(options);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
            assert_1.default.strictEqual(event?.text, '@workspace');
            assert_1.default.strictEqual(event?.waitingForInput, true);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'slash' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
            assert_1.default.strictEqual(event?.text, 'slash');
            assert_1.default.strictEqual(event?.waitingForInput, false);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'slash fix' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
            assert_1.default.strictEqual(event?.text, '/fix');
            assert_1.default.strictEqual(event?.waitingForInput, true);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'slash fix' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
            assert_1.default.strictEqual(event?.text, '/fix');
            assert_1.default.strictEqual(event?.waitingForInput, true);
            await createSession(options);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
            assert_1.default.strictEqual(event?.text, '@workspace');
            assert_1.default.strictEqual(event?.waitingForInput, true);
            emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'slash fix' });
            assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
            assert_1.default.strictEqual(event?.text, '/fix');
            assert_1.default.strictEqual(event?.waitingForInput, true);
        }
    }
    test('waiting for input', async () => {
        // Agent
        await createSession({ usesAgents: true, model: {} });
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, '@workspace');
        assert_1.default.strictEqual(event.waitingForInput, true);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, '@workspace');
        assert_1.default.strictEqual(event.waitingForInput, true);
        // Slash Command
        await createSession({ usesAgents: true, model: {} });
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognizing, text: 'At workspace slash explain' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognizing);
        assert_1.default.strictEqual(event?.text, '@workspace /explain');
        assert_1.default.strictEqual(event.waitingForInput, true);
        emitter.fire({ status: speechService_js_1.SpeechToTextStatus.Recognized, text: 'At workspace slash explain' });
        assert_1.default.strictEqual(event?.status, speechService_js_1.SpeechToTextStatus.Recognized);
        assert_1.default.strictEqual(event?.text, '@workspace /explain');
        assert_1.default.strictEqual(event.waitingForInput, true);
    });
    (0, utils_js_1.ensureNoDisposablesAreLeakedInTestSuite)();
});
