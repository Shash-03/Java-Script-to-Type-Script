"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatToolInvocation = void 0;
const buffer_js_1 = require("../../../../../../base/common/buffer.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const nls_js_1 = require("../../../../../../nls.js");
const chatService_js_1 = require("../../chatService/chatService.js");
const languageModelToolsService_js_1 = require("../../tools/languageModelToolsService.js");
class ChatToolInvocation {
    get state() {
        return this._state;
    }
    constructor(preparedInvocation, toolData, toolCallId, fromSubAgent, parameters) {
        this.toolCallId = toolCallId;
        this.kind = 'toolInvocation';
        this._progress = (0, observable_js_1.observableValue)(this, { progress: 0 });
        const defaultMessage = (0, nls_js_1.localize)('toolInvocationMessage', "Using {0}", `"${toolData.displayName}"`);
        const invocationMessage = preparedInvocation?.invocationMessage ?? defaultMessage;
        this.invocationMessage = invocationMessage;
        this.pastTenseMessage = preparedInvocation?.pastTenseMessage;
        this.originMessage = preparedInvocation?.originMessage;
        this.confirmationMessages = preparedInvocation?.confirmationMessages;
        this.presentation = preparedInvocation?.presentation;
        this.toolSpecificData = preparedInvocation?.toolSpecificData;
        this.toolId = toolData.id;
        this.source = toolData.source;
        this.fromSubAgent = fromSubAgent;
        this.parameters = parameters;
        if (!this.confirmationMessages?.title) {
            this._state = (0, observable_js_1.observableValue)(this, { type: chatService_js_1.IChatToolInvocation.StateKind.Executing, confirmed: { type: chatService_js_1.ToolConfirmKind.ConfirmationNotNeeded }, progress: this._progress });
        }
        else {
            this._state = (0, observable_js_1.observableValue)(this, {
                type: chatService_js_1.IChatToolInvocation.StateKind.WaitingForConfirmation,
                confirm: reason => {
                    if (reason.type === chatService_js_1.ToolConfirmKind.Denied || reason.type === chatService_js_1.ToolConfirmKind.Skipped) {
                        this._state.set({ type: chatService_js_1.IChatToolInvocation.StateKind.Cancelled, reason: reason.type }, undefined);
                    }
                    else {
                        this._state.set({ type: chatService_js_1.IChatToolInvocation.StateKind.Executing, confirmed: reason, progress: this._progress }, undefined);
                    }
                }
            });
        }
    }
    _setCompleted(result, postConfirmed) {
        if (postConfirmed && (postConfirmed.type === chatService_js_1.ToolConfirmKind.Denied || postConfirmed.type === chatService_js_1.ToolConfirmKind.Skipped)) {
            this._state.set({ type: chatService_js_1.IChatToolInvocation.StateKind.Cancelled, reason: postConfirmed.type }, undefined);
            return;
        }
        this._state.set({
            type: chatService_js_1.IChatToolInvocation.StateKind.Completed,
            confirmed: chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(this) || { type: chatService_js_1.ToolConfirmKind.ConfirmationNotNeeded },
            resultDetails: result?.toolResultDetails,
            postConfirmed,
            contentForModel: result?.content || [],
        }, undefined);
    }
    didExecuteTool(result, final) {
        if (result?.toolResultMessage) {
            this.pastTenseMessage = result.toolResultMessage;
        }
        else if (this._progress.get().message) {
            this.pastTenseMessage = this._progress.get().message;
        }
        if (this.confirmationMessages?.confirmResults && !result?.toolResultError && result?.confirmResults !== false && !final) {
            this._state.set({
                type: chatService_js_1.IChatToolInvocation.StateKind.WaitingForPostApproval,
                confirmed: chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(this) || { type: chatService_js_1.ToolConfirmKind.ConfirmationNotNeeded },
                resultDetails: result?.toolResultDetails,
                contentForModel: result?.content || [],
                confirm: reason => this._setCompleted(result, reason),
            }, undefined);
        }
        else {
            this._setCompleted(result);
        }
        return this._state.get();
    }
    acceptProgress(step) {
        const prev = this._progress.get();
        this._progress.set({
            progress: step.progress || prev.progress || 0,
            message: step.message,
        }, undefined);
    }
    toJSON() {
        // persist the serialized call as 'skipped' if we were waiting for postapproval
        const waitingForPostApproval = this.state.get().type === chatService_js_1.IChatToolInvocation.StateKind.WaitingForPostApproval;
        const details = waitingForPostApproval ? undefined : chatService_js_1.IChatToolInvocation.resultDetails(this);
        return {
            kind: 'toolInvocationSerialized',
            presentation: this.presentation,
            invocationMessage: this.invocationMessage,
            pastTenseMessage: this.pastTenseMessage,
            originMessage: this.originMessage,
            isConfirmed: waitingForPostApproval ? { type: chatService_js_1.ToolConfirmKind.Skipped } : chatService_js_1.IChatToolInvocation.executionConfirmedOrDenied(this),
            isComplete: true,
            source: this.source,
            resultDetails: (0, languageModelToolsService_js_1.isToolResultOutputDetails)(details)
                ? { output: { type: 'data', mimeType: details.output.mimeType, base64Data: (0, buffer_js_1.encodeBase64)(details.output.value) } }
                : details,
            toolSpecificData: this.toolSpecificData,
            toolCallId: this.toolCallId,
            toolId: this.toolId,
            fromSubAgent: this.fromSubAgent,
            generatedTitle: this.generatedTitle,
        };
    }
}
exports.ChatToolInvocation = ChatToolInvocation;
