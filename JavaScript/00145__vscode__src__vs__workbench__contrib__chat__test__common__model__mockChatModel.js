"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockChatModel = void 0;
const event_js_1 = require("../../../../../../base/common/event.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const constants_js_1 = require("../../../common/constants.js");
class MockChatModel extends lifecycle_js_1.Disposable {
    constructor(sessionResource) {
        super();
        this.sessionResource = sessionResource;
        this.onDidDispose = this._register(new event_js_1.Emitter()).event;
        this.onDidChange = this._register(new event_js_1.Emitter()).event;
        this.sessionId = '';
        this.timestamp = 0;
        this.timing = { startTime: 0 };
        this.initialLocation = constants_js_1.ChatAgentLocation.Chat;
        this.title = '';
        this.hasCustomTitle = false;
        this.lastMessageDate = Date.now();
        this.creationDate = Date.now();
        this.requests = [];
        this.requestInProgress = (0, observable_js_1.observableValue)('requestInProgress', false);
        this.requestNeedsInput = (0, observable_js_1.observableValue)('requestNeedsInput', undefined);
        this.inputPlaceholder = undefined;
        this.editingSession = undefined;
        this.checkpoint = undefined;
        this.willKeepAlive = true;
        this.inputModel = {
            state: (0, observable_js_1.observableValue)('inputModelState', undefined),
            setState: () => { },
            clearState: () => { },
            toJSON: () => undefined
        };
        this.contributedChatSession = undefined;
        this.isDisposed = false;
        this.hasRequests = false;
        this.lastRequest = undefined;
        this.lastRequestObs = (0, observable_js_1.observableValue)('lastRequest', undefined);
    }
    dispose() {
        this.isDisposed = true;
        super.dispose();
    }
    startEditingSession(isGlobalEditingSession, transferFromSession) { }
    getRequests() { return []; }
    setCheckpoint(requestId) { }
    toExport() {
        return {
            initialLocation: this.initialLocation,
            requests: [],
            responderUsername: '',
            responderAvatarIconUri: undefined
        };
    }
    toJSON() {
        return {
            version: 3,
            sessionId: this.sessionId,
            creationDate: this.timestamp,
            lastMessageDate: this.lastMessageDate,
            customTitle: this.customTitle,
            initialLocation: this.initialLocation,
            requests: [],
            responderUsername: '',
            responderAvatarIconUri: undefined
        };
    }
}
exports.MockChatModel = MockChatModel;
