"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkModeOption = checkModeOption;
exports.migrateLegacyTerminalToolSpecificData = migrateLegacyTerminalToolSpecificData;
exports.awaitStatsForSession = awaitStatsForSession;
const map_js_1 = require("../../../../base/common/map.js");
const chatEditingService_js_1 = require("./editing/chatEditingService.js");
const chatService_js_1 = require("./chatService/chatService.js");
function checkModeOption(mode, option) {
    if (option === undefined) {
        return undefined;
    }
    if (typeof option === 'function') {
        return option(mode);
    }
    return option;
}
/**
 * @deprecated This is the old API shape, we should support this for a while before removing it so
 * we don't break existing chats
 */
function migrateLegacyTerminalToolSpecificData(data) {
    if ((0, chatService_js_1.isLegacyChatTerminalToolInvocationData)(data)) {
        data = {
            kind: 'terminal',
            commandLine: {
                original: data.command,
                toolEdited: undefined,
                userEdited: undefined
            },
            language: data.language
        };
    }
    return data;
}
async function awaitStatsForSession(model) {
    if (!model.editingSession) {
        return undefined;
    }
    await (0, chatEditingService_js_1.chatEditingSessionIsReady)(model.editingSession);
    await Promise.all(model.editingSession.entries.get().map(entry => entry.getDiffInfo?.()));
    const diffs = model.editingSession.entries.get();
    const reduceResult = diffs.reduce((acc, diff) => {
        acc.fileUris.add(diff.originalURI);
        acc.added += diff.linesAdded?.get() ?? 0;
        acc.removed += diff.linesRemoved?.get() ?? 0;
        return acc;
    }, { fileUris: new map_js_1.ResourceSet(), added: 0, removed: 0 });
    if (reduceResult.fileUris.size > 0 && (reduceResult.added > 0 || reduceResult.removed > 0)) {
        return {
            fileCount: reduceResult.fileUris.size,
            added: reduceResult.added,
            removed: reduceResult.removed
        };
    }
    return undefined;
}
