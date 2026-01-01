"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalAgentsSessionsProvider = void 0;
const arrays_js_1 = require("../../../../../base/common/arrays.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const event_js_1 = require("../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../../base/common/map.js");
const network_js_1 = require("../../../../../base/common/network.js");
const chatService_js_1 = require("../../common/chatService/chatService.js");
const chatSessionsService_js_1 = require("../../common/chatSessionsService.js");
const chatUri_js_1 = require("../../common/model/chatUri.js");
class LocalAgentsSessionsProvider extends lifecycle_js_1.Disposable {
    constructor(chatService, chatSessionsService) {
        super();
        this.chatService = chatService;
        this.chatSessionsService = chatSessionsService;
        this.chatSessionType = chatSessionsService_js_1.localChatSessionType;
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
        this._onDidChangeChatSessionItems = this._register(new event_js_1.Emitter());
        this.onDidChangeChatSessionItems = this._onDidChangeChatSessionItems.event;
        this._register(this.chatSessionsService.registerChatSessionItemProvider(this));
        this.registerListeners();
    }
    registerListeners() {
        this._register(this.chatSessionsService.registerChatModelChangeListeners(this.chatService, network_js_1.Schemas.vscodeLocalChatSession, () => this._onDidChangeChatSessionItems.fire()));
        this._register(this.chatSessionsService.onDidChangeSessionItems(sessionType => {
            if (sessionType === this.chatSessionType) {
                this._onDidChange.fire();
            }
        }));
        this._register(this.chatService.onDidDisposeSession(e => {
            const session = e.sessionResource.filter(resource => (0, chatUri_js_1.getChatSessionType)(resource) === this.chatSessionType);
            if (session.length > 0) {
                this._onDidChangeChatSessionItems.fire();
            }
        }));
    }
    async provideChatSessionItems(token) {
        const sessions = [];
        const sessionsByResource = new map_js_1.ResourceSet();
        for (const sessionDetail of await this.chatService.getLiveSessionItems()) {
            const editorSession = this.toChatSessionItem(sessionDetail);
            if (!editorSession) {
                continue;
            }
            sessionsByResource.add(sessionDetail.sessionResource);
            sessions.push(editorSession);
        }
        if (!token.isCancellationRequested) {
            const history = await this.getHistoryItems();
            sessions.push(...history.filter(historyItem => !sessionsByResource.has(historyItem.resource)));
        }
        return sessions;
    }
    async getHistoryItems() {
        try {
            const historyItems = await this.chatService.getHistorySessionItems();
            return (0, arrays_js_1.coalesce)(historyItems.map(history => this.toChatSessionItem(history)));
        }
        catch (error) {
            return [];
        }
    }
    toChatSessionItem(chat) {
        const model = this.chatService.getSession(chat.sessionResource);
        let description;
        if (model) {
            if (!model.hasRequests) {
                return undefined; // ignore sessions without requests
            }
            description = this.chatSessionsService.getInProgressSessionDescription(model);
        }
        return {
            resource: chat.sessionResource,
            provider: this,
            label: chat.title,
            description,
            status: model ? this.modelToStatus(model) : this.chatResponseStateToStatus(chat.lastResponseState),
            iconPath: codicons_js_1.Codicon.chatSparkle,
            timing: chat.timing,
            changes: chat.stats ? {
                insertions: chat.stats.added,
                deletions: chat.stats.removed,
                files: chat.stats.fileCount,
            } : undefined
        };
    }
    modelToStatus(model) {
        if (model.requestInProgress.get()) {
            return chatSessionsService_js_1.ChatSessionStatus.InProgress;
        }
        const lastRequest = model.getRequests().at(-1);
        if (lastRequest?.response) {
            if (lastRequest.response.state === chatService_js_1.ResponseModelState.NeedsInput) {
                return chatSessionsService_js_1.ChatSessionStatus.NeedsInput;
            }
            else if (lastRequest.response.isCanceled || lastRequest.response.result?.errorDetails?.code === 'canceled') {
                return chatSessionsService_js_1.ChatSessionStatus.Completed;
            }
            else if (lastRequest.response.result?.errorDetails) {
                return chatSessionsService_js_1.ChatSessionStatus.Failed;
            }
            else if (lastRequest.response.isComplete) {
                return chatSessionsService_js_1.ChatSessionStatus.Completed;
            }
            else {
                return chatSessionsService_js_1.ChatSessionStatus.InProgress;
            }
        }
        return undefined;
    }
    chatResponseStateToStatus(state) {
        switch (state) {
            case chatService_js_1.ResponseModelState.Cancelled:
            case chatService_js_1.ResponseModelState.Complete:
                return chatSessionsService_js_1.ChatSessionStatus.Completed;
            case chatService_js_1.ResponseModelState.Failed:
                return chatSessionsService_js_1.ChatSessionStatus.Failed;
            case chatService_js_1.ResponseModelState.Pending:
                return chatSessionsService_js_1.ChatSessionStatus.InProgress;
            case chatService_js_1.ResponseModelState.NeedsInput:
                return chatSessionsService_js_1.ChatSessionStatus.NeedsInput;
        }
    }
}
exports.LocalAgentsSessionsProvider = LocalAgentsSessionsProvider;
LocalAgentsSessionsProvider.ID = 'workbench.contrib.localAgentsSessionsProvider';
