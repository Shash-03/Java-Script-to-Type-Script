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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LanguageModelToolsService = exports.globalAutoApproveDescription = void 0;
const markdownRenderer_js_1 = require("../../../../../base/browser/markdownRenderer.js");
const assert_js_1 = require("../../../../../base/common/assert.js");
const async_js_1 = require("../../../../../base/common/async.js");
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const equals_js_1 = require("../../../../../base/common/equals.js");
const errorMessage_js_1 = require("../../../../../base/common/errorMessage.js");
const errors_js_1 = require("../../../../../base/common/errors.js");
const event_js_1 = require("../../../../../base/common/event.js");
const htmlContent_js_1 = require("../../../../../base/common/htmlContent.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const severity_js_1 = __importDefault(require("../../../../../base/common/severity.js"));
const stopwatch_js_1 = require("../../../../../base/common/stopwatch.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const nls_js_1 = require("../../../../../nls.js");
const accessibilitySignalService_js_1 = require("../../../../../platform/accessibilitySignal/browser/accessibilitySignalService.js");
const JSONContributionRegistry = __importStar(require("../../../../../platform/jsonschemas/common/jsonContributionRegistry.js"));
const platformObservableUtils_js_1 = require("../../../../../platform/observable/common/platformObservableUtils.js");
const platform_js_1 = require("../../../../../platform/registry/common/platform.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const chatContextKeys_js_1 = require("../../common/actions/chatContextKeys.js");
const chatToolInvocation_js_1 = require("../../common/model/chatProgressTypes/chatToolInvocation.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const chatVariableEntries_js_1 = require("../../common/attachments/chatVariableEntries.js");
const constants_js_1 = require("../../common/constants.js");
const languageModelToolsService_js_1 = require("../../common/tools/languageModelToolsService.js");
const chatAccessibilityProvider_js_1 = require("../accessibility/chatAccessibilityProvider.js");
const jsonSchemaRegistry = platform_js_1.Registry.as(JSONContributionRegistry.Extensions.JSONContribution);
const SkipAutoApproveConfirmationKey = 'vscode.chat.tools.global.autoApprove.testMode';
exports.globalAutoApproveDescription = (0, nls_js_1.localize2)({
    key: 'autoApprove2.markdown',
    comment: [
        '{Locked=\'](https://github.com/features/codespaces)\'}',
        '{Locked=\'](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)\'}',
        '{Locked=\'](https://code.visualstudio.com/docs/copilot/security)\'}',
        '{Locked=\'**\'}',
    ]
}, 'Global auto approve also known as "YOLO mode" disables manual approval completely for _all tools in all workspaces_, allowing the agent to act fully autonomously. This is extremely dangerous and is *never* recommended, even containerized environments like [Codespaces](https://github.com/features/codespaces) and [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers) have user keys forwarded into the container that could be compromised.\n\n**This feature disables [critical security protections](https://code.visualstudio.com/docs/copilot/security) and makes it much easier for an attacker to compromise the machine.**');
class LanguageModelToolsService extends lifecycle_js_1.Disposable {
    constructor(_instantiationService, _extensionService, _contextKeyService, _chatService, _dialogService, _telemetryService, _logService, _configurationService, _accessibilityService, _accessibilitySignalService, _storageService, _confirmationService) {
        super();
        this._instantiationService = _instantiationService;
        this._extensionService = _extensionService;
        this._contextKeyService = _contextKeyService;
        this._chatService = _chatService;
        this._dialogService = _dialogService;
        this._telemetryService = _telemetryService;
        this._logService = _logService;
        this._configurationService = _configurationService;
        this._accessibilityService = _accessibilityService;
        this._accessibilitySignalService = _accessibilitySignalService;
        this._storageService = _storageService;
        this._confirmationService = _confirmationService;
        this._onDidChangeTools = this._register(new event_js_1.Emitter());
        this.onDidChangeTools = this._onDidChangeTools.event;
        this._onDidPrepareToolCallBecomeUnresponsive = this._register(new event_js_1.Emitter());
        this.onDidPrepareToolCallBecomeUnresponsive = this._onDidPrepareToolCallBecomeUnresponsive.event;
        /** Throttle tools updates because it sends all tools and runs on context key updates */
        this._onDidChangeToolsScheduler = new async_js_1.RunOnceScheduler(() => this._onDidChangeTools.fire(), 750);
        this._tools = new Map();
        this._toolContextKeys = new Set();
        this._callsByRequestId = new Map();
        this.toolsObservable = (0, observable_js_1.observableFromEventOpts)({ equalsFn: (0, equals_js_1.arrayEqualsC)() }, this.onDidChangeTools, () => Array.from(this.getTools()));
        this._toolSets = new observable_js_1.ObservableSet();
        this.toolSets = (0, observable_js_1.derived)(this, reader => {
            const allToolSets = Array.from(this._toolSets.observable.read(reader));
            return allToolSets.filter(toolSet => this.isPermitted(toolSet, reader));
        });
        this.toolsWithFullReferenceName = (0, observable_js_1.derived)(reader => {
            const result = [];
            const coveredByToolSets = new Set();
            for (const toolSet of this.toolSets.read(reader)) {
                if (toolSet.source.type !== 'user') {
                    result.push([toolSet, getToolSetFullReferenceName(toolSet)]);
                    for (const tool of toolSet.getTools()) {
                        result.push([tool, getToolFullReferenceName(tool, toolSet)]);
                        coveredByToolSets.add(tool);
                    }
                }
            }
            for (const tool of this.toolsObservable.read(reader)) {
                if (tool.canBeReferencedInPrompt && !coveredByToolSets.has(tool) && this.isPermitted(tool, reader)) {
                    result.push([tool, getToolFullReferenceName(tool)]);
                }
            }
            return result;
        });
        this._isAgentModeEnabled = (0, platformObservableUtils_js_1.observableConfigValue)(constants_js_1.ChatConfiguration.AgentEnabled, true, this._configurationService);
        this._register(this._contextKeyService.onDidChangeContext(e => {
            if (e.affectsSome(this._toolContextKeys)) {
                // Not worth it to compute a delta here unless we have many tools changing often
                this._onDidChangeToolsScheduler.schedule();
            }
        }));
        this._register(this._configurationService.onDidChangeConfiguration(e => {
            if (e.affectsConfiguration(constants_js_1.ChatConfiguration.ExtensionToolsEnabled) || e.affectsConfiguration(constants_js_1.ChatConfiguration.AgentEnabled)) {
                this._onDidChangeToolsScheduler.schedule();
            }
        }));
        // Clear out warning accepted state if the setting is disabled
        this._register(event_js_1.Event.runAndSubscribe(this._configurationService.onDidChangeConfiguration, e => {
            if (!e || e.affectsConfiguration(constants_js_1.ChatConfiguration.GlobalAutoApprove)) {
                if (this._configurationService.getValue(constants_js_1.ChatConfiguration.GlobalAutoApprove) !== true) {
                    this._storageService.remove("chat.tools.global.autoApprove.optIn" /* AutoApproveStorageKeys.GlobalAutoApproveOptIn */, storage_js_1.StorageScope.APPLICATION);
                }
            }
        }));
        this._ctxToolsCount = chatContextKeys_js_1.ChatContextKeys.Tools.toolsCount.bindTo(_contextKeyService);
        // Create the internal VS Code tool set
        this.vscodeToolSet = this._register(this.createToolSet(languageModelToolsService_js_1.ToolDataSource.Internal, 'vscode', languageModelToolsService_js_1.VSCodeToolReference.vscode, {
            icon: themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.vscode.id),
            description: (0, nls_js_1.localize)('copilot.toolSet.vscode.description', 'Use VS Code features'),
        }));
        // Create the internal Execute tool set
        this.executeToolSet = this._register(this.createToolSet(languageModelToolsService_js_1.ToolDataSource.Internal, 'execute', languageModelToolsService_js_1.SpecedToolAliases.execute, {
            icon: themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.terminal.id),
            description: (0, nls_js_1.localize)('copilot.toolSet.execute.description', 'Execute code and applications on your machine'),
        }));
        // Create the internal Read tool set
        this.readToolSet = this._register(this.createToolSet(languageModelToolsService_js_1.ToolDataSource.Internal, 'read', languageModelToolsService_js_1.SpecedToolAliases.read, {
            icon: themables_js_1.ThemeIcon.fromId(codicons_js_1.Codicon.eye.id),
            description: (0, nls_js_1.localize)('copilot.toolSet.read.description', 'Read files in your workspace'),
        }));
    }
    /**
     * Returns if the given tool or toolset is permitted in the current context.
     * When agent mode is enabled, all tools are permitted (no restriction)
     * When agent mode is disabled only a subset of read-only tools are permitted in agentic-loop contexts.
     */
    isPermitted(toolOrToolSet, reader) {
        const agentModeEnabled = this._isAgentModeEnabled.read(reader);
        if (agentModeEnabled !== false) {
            return true;
        }
        const permittedInternalToolSetIds = [languageModelToolsService_js_1.SpecedToolAliases.read, languageModelToolsService_js_1.SpecedToolAliases.search, languageModelToolsService_js_1.SpecedToolAliases.web];
        if (toolOrToolSet instanceof languageModelToolsService_js_1.ToolSet) {
            const permitted = toolOrToolSet.source.type === 'internal' && permittedInternalToolSetIds.includes(toolOrToolSet.referenceName);
            this._logService.trace(`LanguageModelToolsService#isPermitted: ToolSet ${toolOrToolSet.id} (${toolOrToolSet.referenceName}) permitted=${permitted}`);
            return permitted;
        }
        this._logService.trace(`LanguageModelToolsService#isPermitted: Tool ${toolOrToolSet.id} (${toolOrToolSet.toolReferenceName}) permitted=false`);
        return false;
    }
    dispose() {
        super.dispose();
        this._callsByRequestId.forEach(calls => calls.forEach(call => call.store.dispose()));
        this._ctxToolsCount.reset();
    }
    registerToolData(toolData) {
        if (this._tools.has(toolData.id)) {
            throw new Error(`Tool "${toolData.id}" is already registered.`);
        }
        this._tools.set(toolData.id, { data: toolData });
        this._ctxToolsCount.set(this._tools.size);
        this._onDidChangeToolsScheduler.schedule();
        toolData.when?.keys().forEach(key => this._toolContextKeys.add(key));
        let store;
        if (toolData.inputSchema) {
            store = new lifecycle_js_1.DisposableStore();
            const schemaUrl = (0, languageModelToolsService_js_1.createToolSchemaUri)(toolData.id).toString();
            jsonSchemaRegistry.registerSchema(schemaUrl, toolData.inputSchema, store);
            store.add(jsonSchemaRegistry.registerSchemaAssociation(schemaUrl, `/lm/tool/${toolData.id}/tool_input.json`));
        }
        return (0, lifecycle_js_1.toDisposable)(() => {
            store?.dispose();
            this._tools.delete(toolData.id);
            this._ctxToolsCount.set(this._tools.size);
            this._refreshAllToolContextKeys();
            this._onDidChangeToolsScheduler.schedule();
        });
    }
    flushToolUpdates() {
        this._onDidChangeToolsScheduler.flush();
    }
    _refreshAllToolContextKeys() {
        this._toolContextKeys.clear();
        for (const tool of this._tools.values()) {
            tool.data.when?.keys().forEach(key => this._toolContextKeys.add(key));
        }
    }
    registerToolImplementation(id, tool) {
        const entry = this._tools.get(id);
        if (!entry) {
            throw new Error(`Tool "${id}" was not contributed.`);
        }
        if (entry.impl) {
            throw new Error(`Tool "${id}" already has an implementation.`);
        }
        entry.impl = tool;
        return (0, lifecycle_js_1.toDisposable)(() => {
            entry.impl = undefined;
        });
    }
    registerTool(toolData, tool) {
        return (0, lifecycle_js_1.combinedDisposable)(this.registerToolData(toolData), this.registerToolImplementation(toolData.id, tool));
    }
    getTools(includeDisabled) {
        const toolDatas = iterator_js_1.Iterable.map(this._tools.values(), i => i.data);
        const extensionToolsEnabled = this._configurationService.getValue(constants_js_1.ChatConfiguration.ExtensionToolsEnabled);
        return iterator_js_1.Iterable.filter(toolDatas, toolData => {
            const satisfiesWhenClause = includeDisabled || !toolData.when || this._contextKeyService.contextMatchesRules(toolData.when);
            const satisfiesExternalToolCheck = toolData.source.type !== 'extension' || !!extensionToolsEnabled;
            const satisfiesPermittedCheck = includeDisabled || this.isPermitted(toolData);
            return satisfiesWhenClause && satisfiesExternalToolCheck && satisfiesPermittedCheck;
        });
    }
    getTool(id) {
        return this._getToolEntry(id)?.data;
    }
    _getToolEntry(id) {
        const entry = this._tools.get(id);
        if (entry && (!entry.data.when || this._contextKeyService.contextMatchesRules(entry.data.when))) {
            return entry;
        }
        else {
            return undefined;
        }
    }
    getToolByName(name, includeDisabled) {
        for (const tool of this.getTools(!!includeDisabled)) {
            if (tool.toolReferenceName === name) {
                return tool;
            }
        }
        return undefined;
    }
    async invokeTool(dto, countTokens, token) {
        this._logService.trace(`[LanguageModelToolsService#invokeTool] Invoking tool ${dto.toolId} with parameters ${JSON.stringify(dto.parameters)}`);
        // When invoking a tool, don't validate the "when" clause. An extension may have invoked a tool just as it was becoming disabled, and just let it go through rather than throw and break the chat.
        let tool = this._tools.get(dto.toolId);
        if (!tool) {
            throw new Error(`Tool ${dto.toolId} was not contributed`);
        }
        if (!tool.impl) {
            await this._extensionService.activateByEvent(`onLanguageModelTool:${dto.toolId}`);
            // Extension should activate and register the tool implementation
            tool = this._tools.get(dto.toolId);
            if (!tool?.impl) {
                throw new Error(`Tool ${dto.toolId} does not have an implementation registered.`);
            }
        }
        // Shortcut to write to the model directly here, but could call all the way back to use the real stream.
        let toolInvocation;
        let requestId;
        let store;
        let toolResult;
        let prepareTimeWatch;
        let invocationTimeWatch;
        let preparedInvocation;
        try {
            if (dto.context) {
                store = new lifecycle_js_1.DisposableStore();
                const model = this._chatService.getSession(dto.context.sessionResource);
                if (!model) {
                    throw new Error(`Tool called for unknown chat session`);
                }
                const request = model.getRequests().at(-1);
                requestId = request.id;
                dto.modelId = request.modelId;
                dto.userSelectedTools = request.userSelectedTools && { ...request.userSelectedTools };
                // Replace the token with a new token that we can cancel when cancelToolCallsForRequest is called
                if (!this._callsByRequestId.has(requestId)) {
                    this._callsByRequestId.set(requestId, []);
                }
                const trackedCall = { store };
                this._callsByRequestId.get(requestId).push(trackedCall);
                const source = new cancellation_js_1.CancellationTokenSource();
                store.add((0, lifecycle_js_1.toDisposable)(() => {
                    source.dispose(true);
                }));
                store.add(token.onCancellationRequested(() => {
                    chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, { type: chatService_js_1.ToolConfirmKind.Denied });
                    source.cancel();
                }));
                store.add(source.token.onCancellationRequested(() => {
                    chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, { type: chatService_js_1.ToolConfirmKind.Denied });
                }));
                token = source.token;
                prepareTimeWatch = stopwatch_js_1.StopWatch.create(true);
                preparedInvocation = await this.prepareToolInvocation(tool, dto, token);
                prepareTimeWatch.stop();
                toolInvocation = new chatToolInvocation_js_1.ChatToolInvocation(preparedInvocation, tool.data, dto.callId, dto.fromSubAgent, dto.parameters);
                trackedCall.invocation = toolInvocation;
                const autoConfirmed = await this.shouldAutoConfirm(tool.data.id, tool.data.runsInWorkspace, tool.data.source, dto.parameters);
                if (autoConfirmed) {
                    chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, autoConfirmed);
                }
                this._chatService.appendProgress(request, toolInvocation);
                dto.toolSpecificData = toolInvocation?.toolSpecificData;
                if (preparedInvocation?.confirmationMessages?.title) {
                    if (!chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(toolInvocation) && !autoConfirmed) {
                        this.playAccessibilitySignal([toolInvocation]);
                    }
                    const userConfirmed = await chatService_js_1.IChatToolInvocation.awaitConfirmation(toolInvocation, token);
                    if (userConfirmed.type === chatService_js_1.ToolConfirmKind.Denied) {
                        throw new errors_js_1.CancellationError();
                    }
                    if (userConfirmed.type === chatService_js_1.ToolConfirmKind.Skipped) {
                        toolResult = {
                            content: [{
                                    kind: 'text',
                                    value: 'The user chose to skip the tool call, they want to proceed without running it'
                                }]
                        };
                        return toolResult;
                    }
                    if (dto.toolSpecificData?.kind === 'input') {
                        dto.parameters = dto.toolSpecificData.rawInput;
                        dto.toolSpecificData = undefined;
                    }
                }
            }
            else {
                prepareTimeWatch = stopwatch_js_1.StopWatch.create(true);
                preparedInvocation = await this.prepareToolInvocation(tool, dto, token);
                prepareTimeWatch.stop();
                if (preparedInvocation?.confirmationMessages?.title && !(await this.shouldAutoConfirm(tool.data.id, tool.data.runsInWorkspace, tool.data.source, dto.parameters))) {
                    const result = await this._dialogService.confirm({ message: (0, markdownRenderer_js_1.renderAsPlaintext)(preparedInvocation.confirmationMessages.title), detail: (0, markdownRenderer_js_1.renderAsPlaintext)(preparedInvocation.confirmationMessages.message) });
                    if (!result.confirmed) {
                        throw new errors_js_1.CancellationError();
                    }
                }
                dto.toolSpecificData = preparedInvocation?.toolSpecificData;
            }
            if (token.isCancellationRequested) {
                throw new errors_js_1.CancellationError();
            }
            invocationTimeWatch = stopwatch_js_1.StopWatch.create(true);
            toolResult = await tool.impl.invoke(dto, countTokens, {
                report: step => {
                    toolInvocation?.acceptProgress(step);
                }
            }, token);
            invocationTimeWatch.stop();
            this.ensureToolDetails(dto, toolResult, tool.data);
            if (toolInvocation?.didExecuteTool(toolResult).type === chatService_js_1.IChatToolInvocation.StateKind.WaitingForPostApproval) {
                const autoConfirmedPost = await this.shouldAutoConfirmPostExecution(tool.data.id, tool.data.runsInWorkspace, tool.data.source, dto.parameters);
                if (autoConfirmedPost) {
                    chatService_js_1.IChatToolInvocation.confirmWith(toolInvocation, autoConfirmedPost);
                }
                const postConfirm = await chatService_js_1.IChatToolInvocation.awaitPostConfirmation(toolInvocation, token);
                if (postConfirm.type === chatService_js_1.ToolConfirmKind.Denied) {
                    throw new errors_js_1.CancellationError();
                }
                if (postConfirm.type === chatService_js_1.ToolConfirmKind.Skipped) {
                    toolResult = {
                        content: [{
                                kind: 'text',
                                value: 'The tool executed but the user chose not to share the results'
                            }]
                    };
                }
            }
            this._telemetryService.publicLog2('languageModelToolInvoked', {
                result: 'success',
                chatSessionId: dto.context?.sessionId,
                toolId: tool.data.id,
                toolExtensionId: tool.data.source.type === 'extension' ? tool.data.source.extensionId.value : undefined,
                toolSourceKind: tool.data.source.type,
                prepareTimeMs: prepareTimeWatch?.elapsed(),
                invocationTimeMs: invocationTimeWatch?.elapsed(),
            });
            return toolResult;
        }
        catch (err) {
            const result = (0, errors_js_1.isCancellationError)(err) ? 'userCancelled' : 'error';
            this._telemetryService.publicLog2('languageModelToolInvoked', {
                result,
                chatSessionId: dto.context?.sessionId,
                toolId: tool.data.id,
                toolExtensionId: tool.data.source.type === 'extension' ? tool.data.source.extensionId.value : undefined,
                toolSourceKind: tool.data.source.type,
                prepareTimeMs: prepareTimeWatch?.elapsed(),
                invocationTimeMs: invocationTimeWatch?.elapsed(),
            });
            this._logService.error(`[LanguageModelToolsService#invokeTool] Error from tool ${dto.toolId} with parameters ${JSON.stringify(dto.parameters)}:\n${(0, errorMessage_js_1.toErrorMessage)(err, true)}`);
            toolResult ?? (toolResult = { content: [] });
            toolResult.toolResultError = err instanceof Error ? err.message : String(err);
            if (tool.data.alwaysDisplayInputOutput) {
                toolResult.toolResultDetails = { input: this.formatToolInput(dto), output: [{ type: 'embed', isText: true, value: String(err) }], isError: true };
            }
            throw err;
        }
        finally {
            toolInvocation?.didExecuteTool(toolResult, true);
            if (store) {
                this.cleanupCallDisposables(requestId, store);
            }
        }
    }
    async prepareToolInvocation(tool, dto, token) {
        let prepared;
        if (tool.impl.prepareToolInvocation) {
            const preparePromise = tool.impl.prepareToolInvocation({
                parameters: dto.parameters,
                chatRequestId: dto.chatRequestId,
                chatSessionId: dto.context?.sessionId,
                chatInteractionId: dto.chatInteractionId
            }, token);
            const raceResult = await Promise.race([
                (0, async_js_1.timeout)(3000, token).then(() => 'timeout'),
                preparePromise
            ]);
            if (raceResult === 'timeout') {
                this._onDidPrepareToolCallBecomeUnresponsive.fire({
                    sessionId: dto.context?.sessionId ?? '',
                    toolData: tool.data
                });
            }
            prepared = await preparePromise;
        }
        const isEligibleForAutoApproval = this.isToolEligibleForAutoApproval(tool.data);
        // Default confirmation messages if tool is not eligible for auto-approval
        if (!isEligibleForAutoApproval && !prepared?.confirmationMessages?.title) {
            if (!prepared) {
                prepared = {};
            }
            const fullReferenceName = getToolFullReferenceName(tool.data);
            // TODO: This should be more detailed per tool.
            prepared.confirmationMessages = {
                ...prepared.confirmationMessages,
                title: (0, nls_js_1.localize)('defaultToolConfirmation.title', 'Confirm tool execution'),
                message: (0, nls_js_1.localize)('defaultToolConfirmation.message', 'Run the \'{0}\' tool?', fullReferenceName),
                disclaimer: new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('defaultToolConfirmation.disclaimer', 'Auto approval for \'{0}\' is restricted via {1}.', getToolFullReferenceName(tool.data), (0, htmlContent_js_1.createMarkdownCommandLink)({ title: '`' + constants_js_1.ChatConfiguration.EligibleForAutoApproval + '`', id: 'workbench.action.openSettings', arguments: [constants_js_1.ChatConfiguration.EligibleForAutoApproval] }, false)), { isTrusted: true }),
                allowAutoConfirm: false,
            };
        }
        if (!isEligibleForAutoApproval && prepared?.confirmationMessages?.title) {
            // Always overwrite the disclaimer if not eligible for auto-approval
            prepared.confirmationMessages.disclaimer = new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('defaultToolConfirmation.disclaimer', 'Auto approval for \'{0}\' is restricted via {1}.', getToolFullReferenceName(tool.data), (0, htmlContent_js_1.createMarkdownCommandLink)({ title: '`' + constants_js_1.ChatConfiguration.EligibleForAutoApproval + '`', id: 'workbench.action.openSettings', arguments: [constants_js_1.ChatConfiguration.EligibleForAutoApproval] }, false)), { isTrusted: true });
        }
        if (prepared?.confirmationMessages?.title) {
            if (prepared.toolSpecificData?.kind !== 'terminal' && prepared.confirmationMessages.allowAutoConfirm !== false) {
                prepared.confirmationMessages.allowAutoConfirm = isEligibleForAutoApproval;
            }
            if (!prepared.toolSpecificData && tool.data.alwaysDisplayInputOutput) {
                prepared.toolSpecificData = {
                    kind: 'input',
                    rawInput: dto.parameters,
                };
            }
        }
        return prepared;
    }
    playAccessibilitySignal(toolInvocations) {
        const autoApproved = this._configurationService.getValue(constants_js_1.ChatConfiguration.GlobalAutoApprove);
        if (autoApproved) {
            return;
        }
        const setting = this._configurationService.getValue(accessibilitySignalService_js_1.AccessibilitySignal.chatUserActionRequired.settingsKey);
        if (!setting) {
            return;
        }
        const soundEnabled = setting.sound === 'on' || (setting.sound === 'auto' && (this._accessibilityService.isScreenReaderOptimized()));
        const announcementEnabled = this._accessibilityService.isScreenReaderOptimized() && setting.announcement === 'auto';
        if (soundEnabled || announcementEnabled) {
            this._accessibilitySignalService.playSignal(accessibilitySignalService_js_1.AccessibilitySignal.chatUserActionRequired, { customAlertMessage: this._instantiationService.invokeFunction(chatAccessibilityProvider_js_1.getToolConfirmationAlert, toolInvocations), userGesture: true, modality: !soundEnabled ? 'announcement' : undefined });
        }
    }
    ensureToolDetails(dto, toolResult, toolData) {
        if (!toolResult.toolResultDetails && toolData.alwaysDisplayInputOutput) {
            toolResult.toolResultDetails = {
                input: this.formatToolInput(dto),
                output: this.toolResultToIO(toolResult),
            };
        }
    }
    formatToolInput(dto) {
        return JSON.stringify(dto.parameters, undefined, 2);
    }
    toolResultToIO(toolResult) {
        return toolResult.content.map(part => {
            if (part.kind === 'text') {
                return { type: 'embed', isText: true, value: part.value };
            }
            else if (part.kind === 'promptTsx') {
                return { type: 'embed', isText: true, value: (0, languageModelToolsService_js_1.stringifyPromptTsxPart)(part) };
            }
            else if (part.kind === 'data') {
                return { type: 'embed', value: (0, buffer_js_1.encodeBase64)(part.value.data), mimeType: part.value.mimeType };
            }
            else {
                (0, assert_js_1.assertNever)(part);
            }
        });
    }
    getEligibleForAutoApprovalSpecialCase(toolData) {
        if (toolData.id === 'vscode_fetchWebPage_internal') {
            return 'fetch';
        }
        return undefined;
    }
    isToolEligibleForAutoApproval(toolData) {
        const fullReferenceName = this.getEligibleForAutoApprovalSpecialCase(toolData) ?? getToolFullReferenceName(toolData);
        if (toolData.id === 'copilot_fetchWebPage') {
            // Special case, this fetch will call an internal tool 'vscode_fetchWebPage_internal'
            return true;
        }
        const eligibilityConfig = this._configurationService.getValue(constants_js_1.ChatConfiguration.EligibleForAutoApproval);
        if (eligibilityConfig && typeof eligibilityConfig === 'object' && fullReferenceName) {
            // Direct match
            if (Object.prototype.hasOwnProperty.call(eligibilityConfig, fullReferenceName)) {
                return eligibilityConfig[fullReferenceName];
            }
            // Back compat with legacy names
            if (toolData.legacyToolReferenceFullNames) {
                for (const legacyName of toolData.legacyToolReferenceFullNames) {
                    // Check if the full legacy name is in the config
                    if (Object.prototype.hasOwnProperty.call(eligibilityConfig, legacyName)) {
                        return eligibilityConfig[legacyName];
                    }
                    // Some tools may be both renamed and namespaced from a toolset, eg: xxx/yyy -> yyy
                    if (legacyName.includes('/')) {
                        const trimmedLegacyName = legacyName.split('/').pop();
                        if (trimmedLegacyName && Object.prototype.hasOwnProperty.call(eligibilityConfig, trimmedLegacyName)) {
                            return eligibilityConfig[trimmedLegacyName];
                        }
                    }
                }
            }
        }
        return true;
    }
    async shouldAutoConfirm(toolId, runsInWorkspace, source, parameters) {
        const tool = this._tools.get(toolId);
        if (!tool) {
            return undefined;
        }
        if (!this.isToolEligibleForAutoApproval(tool.data)) {
            return undefined;
        }
        const reason = this._confirmationService.getPreConfirmAction({ toolId, source, parameters });
        if (reason) {
            return reason;
        }
        const config = this._configurationService.inspect(constants_js_1.ChatConfiguration.GlobalAutoApprove);
        // If we know the tool runs at a global level, only consider the global config.
        // If we know the tool runs at a workspace level, use those specific settings when appropriate.
        let value = config.value ?? config.defaultValue;
        if (typeof runsInWorkspace === 'boolean') {
            value = config.userLocalValue ?? config.applicationValue;
            if (runsInWorkspace) {
                value = config.workspaceValue ?? config.workspaceFolderValue ?? config.userRemoteValue ?? value;
            }
        }
        const autoConfirm = value === true || (typeof value === 'object' && value.hasOwnProperty(toolId) && value[toolId] === true);
        if (autoConfirm) {
            if (await this._checkGlobalAutoApprove()) {
                return { type: chatService_js_1.ToolConfirmKind.Setting, id: constants_js_1.ChatConfiguration.GlobalAutoApprove };
            }
        }
        return undefined;
    }
    async shouldAutoConfirmPostExecution(toolId, runsInWorkspace, source, parameters) {
        if (this._configurationService.getValue(constants_js_1.ChatConfiguration.GlobalAutoApprove) && await this._checkGlobalAutoApprove()) {
            return { type: chatService_js_1.ToolConfirmKind.Setting, id: constants_js_1.ChatConfiguration.GlobalAutoApprove };
        }
        return this._confirmationService.getPostConfirmAction({ toolId, source, parameters });
    }
    async _checkGlobalAutoApprove() {
        const optedIn = this._storageService.getBoolean("chat.tools.global.autoApprove.optIn" /* AutoApproveStorageKeys.GlobalAutoApproveOptIn */, storage_js_1.StorageScope.APPLICATION, false);
        if (optedIn) {
            return true;
        }
        if (this._contextKeyService.getContextKeyValue(SkipAutoApproveConfirmationKey) === true) {
            return true;
        }
        const promptResult = await this._dialogService.prompt({
            type: severity_js_1.default.Warning,
            message: (0, nls_js_1.localize)('autoApprove2.title', 'Enable global auto approve?'),
            buttons: [
                {
                    label: (0, nls_js_1.localize)('autoApprove2.button.enable', 'Enable'),
                    run: () => true
                },
                {
                    label: (0, nls_js_1.localize)('autoApprove2.button.disable', 'Disable'),
                    run: () => false
                },
            ],
            custom: {
                icon: codicons_js_1.Codicon.warning,
                disableCloseAction: true,
                markdownDetails: [{
                        markdown: new htmlContent_js_1.MarkdownString(exports.globalAutoApproveDescription.value),
                    }],
            }
        });
        if (promptResult.result !== true) {
            await this._configurationService.updateValue(constants_js_1.ChatConfiguration.GlobalAutoApprove, false);
            return false;
        }
        this._storageService.store("chat.tools.global.autoApprove.optIn" /* AutoApproveStorageKeys.GlobalAutoApproveOptIn */, true, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.USER);
        return true;
    }
    cleanupCallDisposables(requestId, store) {
        if (requestId) {
            const disposables = this._callsByRequestId.get(requestId);
            if (disposables) {
                const index = disposables.findIndex(d => d.store === store);
                if (index > -1) {
                    disposables.splice(index, 1);
                }
                if (disposables.length === 0) {
                    this._callsByRequestId.delete(requestId);
                }
            }
        }
        store.dispose();
    }
    cancelToolCallsForRequest(requestId) {
        const calls = this._callsByRequestId.get(requestId);
        if (calls) {
            calls.forEach(call => call.store.dispose());
            this._callsByRequestId.delete(requestId);
        }
    }
    *getToolSetAliases(toolSet, fullReferenceName) {
        if (fullReferenceName !== toolSet.referenceName) {
            yield toolSet.referenceName; // tool set name without '/*'
        }
        if (toolSet.legacyFullNames) {
            yield* toolSet.legacyFullNames;
        }
        switch (toolSet.referenceName) {
            case 'github':
                for (const alias of LanguageModelToolsService.githubMCPServerAliases) {
                    yield alias + '/*';
                }
                break;
            case 'playwright':
                for (const alias of LanguageModelToolsService.playwrightMCPServerAliases) {
                    yield alias + '/*';
                }
                break;
            case languageModelToolsService_js_1.SpecedToolAliases.execute: // 'execute'
                yield 'shell'; // legacy alias
                break;
            case languageModelToolsService_js_1.SpecedToolAliases.agent: // 'agent'
                yield languageModelToolsService_js_1.VSCodeToolReference.runSubagent; // prefer the tool set over th old tool name
                yield 'custom-agent'; // legacy alias
                break;
        }
    }
    *getToolAliases(toolSet, fullReferenceName) {
        const referenceName = toolSet.toolReferenceName ?? toolSet.displayName;
        if (fullReferenceName !== referenceName && referenceName !== languageModelToolsService_js_1.VSCodeToolReference.runSubagent) {
            yield referenceName; // simple name, without toolset name
        }
        if (toolSet.legacyToolReferenceFullNames) {
            for (const legacyName of toolSet.legacyToolReferenceFullNames) {
                yield legacyName;
                const lastSlashIndex = legacyName.lastIndexOf('/');
                if (lastSlashIndex !== -1) {
                    yield legacyName.substring(lastSlashIndex + 1); // it was also known under the simple name
                }
            }
        }
        const slashIndex = fullReferenceName.lastIndexOf('/');
        if (slashIndex !== -1) {
            switch (fullReferenceName.substring(0, slashIndex)) {
                case 'github':
                    for (const alias of LanguageModelToolsService.githubMCPServerAliases) {
                        yield alias + fullReferenceName.substring(slashIndex);
                    }
                    break;
                case 'playwright':
                    for (const alias of LanguageModelToolsService.playwrightMCPServerAliases) {
                        yield alias + fullReferenceName.substring(slashIndex);
                    }
                    break;
            }
        }
    }
    /**
     * Create a map that contains all tools and toolsets with their enablement state.
     * @param fullReferenceNames A list of tool or toolset by their full reference names that are enabled.
     * @returns A map of tool or toolset instances to their enablement state.
     */
    toToolAndToolSetEnablementMap(fullReferenceNames, _target) {
        const toolOrToolSetNames = new Set(fullReferenceNames);
        const result = new Map();
        for (const [tool, fullReferenceName] of this.toolsWithFullReferenceName.get()) {
            if (tool instanceof languageModelToolsService_js_1.ToolSet) {
                const enabled = toolOrToolSetNames.has(fullReferenceName) || iterator_js_1.Iterable.some(this.getToolSetAliases(tool, fullReferenceName), name => toolOrToolSetNames.has(name));
                result.set(tool, enabled);
                if (enabled) {
                    for (const memberTool of tool.getTools()) {
                        result.set(memberTool, true);
                    }
                }
            }
            else {
                if (!result.has(tool)) { // already set via an enabled toolset
                    const enabled = toolOrToolSetNames.has(fullReferenceName)
                        || iterator_js_1.Iterable.some(this.getToolAliases(tool, fullReferenceName), name => toolOrToolSetNames.has(name))
                        || !!tool.legacyToolReferenceFullNames?.some(toolFullName => {
                            // enable tool if just the legacy tool set name is present
                            const index = toolFullName.lastIndexOf('/');
                            return index !== -1 && toolOrToolSetNames.has(toolFullName.substring(0, index));
                        });
                    result.set(tool, enabled);
                }
            }
        }
        // also add all user tool sets (not part of the prompt referencable tools)
        for (const toolSet of this._toolSets) {
            if (toolSet.source.type === 'user') {
                const enabled = iterator_js_1.Iterable.every(toolSet.getTools(), t => result.get(t) === true);
                result.set(toolSet, enabled);
            }
        }
        return result;
    }
    toFullReferenceNames(map) {
        const result = [];
        const toolsCoveredByEnabledToolSet = new Set();
        for (const [tool, fullReferenceName] of this.toolsWithFullReferenceName.get()) {
            if (tool instanceof languageModelToolsService_js_1.ToolSet) {
                if (map.get(tool)) {
                    result.push(fullReferenceName);
                    for (const memberTool of tool.getTools()) {
                        toolsCoveredByEnabledToolSet.add(memberTool);
                    }
                }
            }
            else {
                if (map.get(tool) && !toolsCoveredByEnabledToolSet.has(tool)) {
                    result.push(fullReferenceName);
                }
            }
        }
        return result;
    }
    toToolReferences(variableReferences) {
        const toolsOrToolSetByName = new Map();
        for (const [tool, fullReferenceName] of this.toolsWithFullReferenceName.get()) {
            toolsOrToolSetByName.set(fullReferenceName, tool);
        }
        const result = [];
        for (const ref of variableReferences) {
            const toolOrToolSet = toolsOrToolSetByName.get(ref.name);
            if (toolOrToolSet) {
                if (toolOrToolSet instanceof languageModelToolsService_js_1.ToolSet) {
                    result.push((0, chatVariableEntries_js_1.toToolSetVariableEntry)(toolOrToolSet, ref.range));
                }
                else {
                    result.push((0, chatVariableEntries_js_1.toToolVariableEntry)(toolOrToolSet, ref.range));
                }
            }
        }
        return result;
    }
    getToolSet(id) {
        for (const toolSet of this._toolSets) {
            if (toolSet.id === id) {
                return toolSet;
            }
        }
        return undefined;
    }
    getToolSetByName(name) {
        for (const toolSet of this._toolSets) {
            if (toolSet.referenceName === name) {
                return toolSet;
            }
        }
        return undefined;
    }
    getSpecedToolSetName(referenceName) {
        if (LanguageModelToolsService.githubMCPServerAliases.includes(referenceName)) {
            return 'github';
        }
        if (LanguageModelToolsService.playwrightMCPServerAliases.includes(referenceName)) {
            return 'playwright';
        }
        return referenceName;
    }
    createToolSet(source, id, referenceName, options) {
        const that = this;
        referenceName = this.getSpecedToolSetName(referenceName);
        const result = new class extends languageModelToolsService_js_1.ToolSet {
            dispose() {
                if (that._toolSets.has(result)) {
                    this._tools.clear();
                    that._toolSets.delete(result);
                }
            }
        }(id, referenceName, options?.icon ?? codicons_js_1.Codicon.tools, source, options?.description, options?.legacyFullNames);
        this._toolSets.add(result);
        return result;
    }
    *getFullReferenceNames() {
        for (const [, fullReferenceName] of this.toolsWithFullReferenceName.get()) {
            yield fullReferenceName;
        }
    }
    getDeprecatedFullReferenceNames() {
        const result = new Map();
        const knownToolSetNames = new Set();
        const add = (name, fullReferenceName) => {
            if (name !== fullReferenceName) {
                if (!result.has(name)) {
                    result.set(name, new Set());
                }
                result.get(name).add(fullReferenceName);
            }
        };
        for (const [tool, _] of this.toolsWithFullReferenceName.get()) {
            if (tool instanceof languageModelToolsService_js_1.ToolSet) {
                knownToolSetNames.add(tool.referenceName);
                if (tool.legacyFullNames) {
                    for (const legacyName of tool.legacyFullNames) {
                        knownToolSetNames.add(legacyName);
                    }
                }
            }
        }
        for (const [tool, fullReferenceName] of this.toolsWithFullReferenceName.get()) {
            if (tool instanceof languageModelToolsService_js_1.ToolSet) {
                for (const alias of this.getToolSetAliases(tool, fullReferenceName)) {
                    add(alias, fullReferenceName);
                }
            }
            else {
                for (const alias of this.getToolAliases(tool, fullReferenceName)) {
                    add(alias, fullReferenceName);
                }
                if (tool.legacyToolReferenceFullNames) {
                    for (const legacyName of tool.legacyToolReferenceFullNames) {
                        // for any 'orphaned' toolsets (toolsets that no longer exist and
                        // do not have an explicit legacy mapping), we should
                        // just point them to the list of tools directly
                        if (legacyName.includes('/')) {
                            const toolSetFullName = legacyName.substring(0, legacyName.lastIndexOf('/'));
                            if (!knownToolSetNames.has(toolSetFullName)) {
                                add(toolSetFullName, fullReferenceName);
                            }
                        }
                    }
                }
            }
        }
        return result;
    }
    getToolByFullReferenceName(fullReferenceName) {
        for (const [tool, toolFullReferenceName] of this.toolsWithFullReferenceName.get()) {
            if (fullReferenceName === toolFullReferenceName) {
                return tool;
            }
            const aliases = tool instanceof languageModelToolsService_js_1.ToolSet ? this.getToolSetAliases(tool, toolFullReferenceName) : this.getToolAliases(tool, toolFullReferenceName);
            if (iterator_js_1.Iterable.some(aliases, alias => fullReferenceName === alias)) {
                return tool;
            }
        }
        return undefined;
    }
    getFullReferenceName(tool, toolSet) {
        if (tool instanceof languageModelToolsService_js_1.ToolSet) {
            return getToolSetFullReferenceName(tool);
        }
        return getToolFullReferenceName(tool, toolSet);
    }
}
exports.LanguageModelToolsService = LanguageModelToolsService;
LanguageModelToolsService.githubMCPServerAliases = ['github/github-mcp-server', 'io.github.github/github-mcp-server', 'github-mcp-server'];
LanguageModelToolsService.playwrightMCPServerAliases = ['microsoft/playwright-mcp', 'com.microsoft/playwright-mcp'];
function getToolFullReferenceName(tool, toolSet) {
    const toolName = tool.toolReferenceName ?? tool.displayName;
    if (toolSet) {
        return `${toolSet.referenceName}/${toolName}`;
    }
    else if (tool.source.type === 'extension') {
        return `${tool.source.extensionId.value.toLowerCase()}/${toolName}`;
    }
    return toolName;
}
function getToolSetFullReferenceName(toolSet) {
    if (toolSet.source.type === 'mcp') {
        return `${toolSet.referenceName}/*`;
    }
    return toolSet.referenceName;
}
