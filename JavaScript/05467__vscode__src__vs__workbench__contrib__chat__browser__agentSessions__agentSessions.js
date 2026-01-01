"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AGENT_SESSION_DELETE_ACTION_ID = exports.AGENT_SESSION_RENAME_ACTION_ID = exports.agentSessionSelectedUnfocusedBadgeBorder = exports.agentSessionSelectedBadgeBorder = exports.agentSessionReadIndicatorForeground = exports.AgentSessionsViewerPosition = exports.AgentSessionsViewerOrientation = exports.AgentSessionProviders = void 0;
exports.getAgentSessionProviderName = getAgentSessionProviderName;
exports.getAgentSessionProviderIcon = getAgentSessionProviderIcon;
const nls_js_1 = require("../../../../../nls.js");
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const chatSessionsService_js_1 = require("../../common/chatSessionsService.js");
const colorRegistry_js_1 = require("../../../../../platform/theme/common/colorRegistry.js");
var AgentSessionProviders;
(function (AgentSessionProviders) {
    AgentSessionProviders[AgentSessionProviders["Local"] = chatSessionsService_js_1.localChatSessionType] = "Local";
    AgentSessionProviders["Background"] = "copilotcli";
    AgentSessionProviders["Cloud"] = "copilot-cloud-agent";
})(AgentSessionProviders || (exports.AgentSessionProviders = AgentSessionProviders = {}));
function getAgentSessionProviderName(provider) {
    switch (provider) {
        case AgentSessionProviders.Local:
            return (0, nls_js_1.localize)('chat.session.providerLabel.local', "Local");
        case AgentSessionProviders.Background:
            return (0, nls_js_1.localize)('chat.session.providerLabel.background', "Background");
        case AgentSessionProviders.Cloud:
            return (0, nls_js_1.localize)('chat.session.providerLabel.cloud', "Cloud");
    }
}
function getAgentSessionProviderIcon(provider) {
    switch (provider) {
        case AgentSessionProviders.Local:
            return codicons_js_1.Codicon.vm;
        case AgentSessionProviders.Background:
            return codicons_js_1.Codicon.worktree;
        case AgentSessionProviders.Cloud:
            return codicons_js_1.Codicon.cloud;
    }
}
var AgentSessionsViewerOrientation;
(function (AgentSessionsViewerOrientation) {
    AgentSessionsViewerOrientation[AgentSessionsViewerOrientation["Stacked"] = 1] = "Stacked";
    AgentSessionsViewerOrientation[AgentSessionsViewerOrientation["SideBySide"] = 2] = "SideBySide";
})(AgentSessionsViewerOrientation || (exports.AgentSessionsViewerOrientation = AgentSessionsViewerOrientation = {}));
var AgentSessionsViewerPosition;
(function (AgentSessionsViewerPosition) {
    AgentSessionsViewerPosition[AgentSessionsViewerPosition["Left"] = 1] = "Left";
    AgentSessionsViewerPosition[AgentSessionsViewerPosition["Right"] = 2] = "Right";
})(AgentSessionsViewerPosition || (exports.AgentSessionsViewerPosition = AgentSessionsViewerPosition = {}));
exports.agentSessionReadIndicatorForeground = (0, colorRegistry_js_1.registerColor)('agentSessionReadIndicator.foreground', { dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.foreground, 0.15), light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.foreground, 0.15), hcDark: null, hcLight: null }, (0, nls_js_1.localize)('agentSessionReadIndicatorForeground', "Foreground color for the read indicator in an agent session."));
exports.agentSessionSelectedBadgeBorder = (0, colorRegistry_js_1.registerColor)('agentSessionSelectedBadge.border', { dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.listActiveSelectionForeground, 0.3), light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.listActiveSelectionForeground, 0.3), hcDark: colorRegistry_js_1.foreground, hcLight: colorRegistry_js_1.foreground }, (0, nls_js_1.localize)('agentSessionSelectedBadgeBorder', "Border color for the badges in selected agent session items."));
exports.agentSessionSelectedUnfocusedBadgeBorder = (0, colorRegistry_js_1.registerColor)('agentSessionSelectedUnfocusedBadge.border', { dark: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.foreground, 0.3), light: (0, colorRegistry_js_1.transparent)(colorRegistry_js_1.foreground, 0.3), hcDark: colorRegistry_js_1.foreground, hcLight: colorRegistry_js_1.foreground }, (0, nls_js_1.localize)('agentSessionSelectedUnfocusedBadgeBorder', "Border color for the badges in selected agent session items when the view is unfocused."));
exports.AGENT_SESSION_RENAME_ACTION_ID = 'agentSession.rename';
exports.AGENT_SESSION_DELETE_ACTION_ID = 'agentSession.delete';
