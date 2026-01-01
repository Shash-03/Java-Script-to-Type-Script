"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiEditTelemetryServiceImpl = void 0;
const textModelEditSource_js_1 = require("../../../../../../editor/common/textModelEditSource.js");
const telemetryUtils_js_1 = require("../../../../../../platform/telemetry/common/telemetryUtils.js");
const forwardingTelemetryService_js_1 = require("../../../../../../platform/dataChannel/browser/forwardingTelemetryService.js");
class AiEditTelemetryServiceImpl {
    constructor(instantiationService, _randomService) {
        this.instantiationService = instantiationService;
        this._randomService = _randomService;
        this._telemetryService = this.instantiationService.createInstance(forwardingTelemetryService_js_1.DataChannelForwardingTelemetryService);
    }
    createSuggestionId(data) {
        const suggestionId = textModelEditSource_js_1.EditSuggestionId.newId(ns => this._randomService.generatePrefixedUuid(ns));
        this._telemetryService.publicLog2('editTelemetry.codeSuggested', {
            eventId: this._randomService.generatePrefixedUuid('evt'),
            suggestionId: suggestionId,
            presentation: data.presentation,
            feature: data.feature,
            sourceExtensionId: data.source?.extensionId,
            sourceExtensionVersion: data.source?.extensionVersion,
            sourceProviderId: data.source?.providerId,
            languageId: data.languageId,
            editCharsInserted: data.editDeltaInfo?.charsAdded,
            editCharsDeleted: data.editDeltaInfo?.charsRemoved,
            editLinesInserted: data.editDeltaInfo?.linesAdded,
            editLinesDeleted: data.editDeltaInfo?.linesRemoved,
            modeId: data.modeId,
            modelId: new telemetryUtils_js_1.TelemetryTrustedValue(data.modelId),
            applyCodeBlockSuggestionId: data.applyCodeBlockSuggestionId,
            ...(0, forwardingTelemetryService_js_1.forwardToChannelIf)((0, forwardingTelemetryService_js_1.isCopilotLikeExtension)(data.source?.extensionId)),
        });
        return suggestionId;
    }
    handleCodeAccepted(data) {
        this._telemetryService.publicLog2('editTelemetry.codeAccepted', {
            eventId: this._randomService.generatePrefixedUuid('evt'),
            suggestionId: data.suggestionId,
            presentation: data.presentation,
            feature: data.feature,
            sourceExtensionId: data.source?.extensionId,
            sourceExtensionVersion: data.source?.extensionVersion,
            sourceProviderId: data.source?.providerId,
            languageId: data.languageId,
            editCharsInserted: data.editDeltaInfo?.charsAdded,
            editCharsDeleted: data.editDeltaInfo?.charsRemoved,
            editLinesInserted: data.editDeltaInfo?.linesAdded,
            editLinesDeleted: data.editDeltaInfo?.linesRemoved,
            modeId: data.modeId,
            modelId: new telemetryUtils_js_1.TelemetryTrustedValue(data.modelId),
            applyCodeBlockSuggestionId: data.applyCodeBlockSuggestionId,
            acceptanceMethod: data.acceptanceMethod,
            ...(0, forwardingTelemetryService_js_1.forwardToChannelIf)((0, forwardingTelemetryService_js_1.isCopilotLikeExtension)(data.source?.extensionId)),
        });
    }
}
exports.AiEditTelemetryServiceImpl = AiEditTelemetryServiceImpl;
