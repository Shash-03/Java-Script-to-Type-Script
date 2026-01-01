"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatRequestVariableSet = exports.PromptFileVariableKind = exports.IChatRequestVariableEntry = exports.IDiagnosticVariableEntryFilterData = void 0;
exports.isImplicitVariableEntry = isImplicitVariableEntry;
exports.isStringVariableEntry = isStringVariableEntry;
exports.isTerminalVariableEntry = isTerminalVariableEntry;
exports.isDebugVariableEntry = isDebugVariableEntry;
exports.isPasteVariableEntry = isPasteVariableEntry;
exports.isWorkspaceVariableEntry = isWorkspaceVariableEntry;
exports.isImageVariableEntry = isImageVariableEntry;
exports.isNotebookOutputVariableEntry = isNotebookOutputVariableEntry;
exports.isElementVariableEntry = isElementVariableEntry;
exports.isDiagnosticsVariableEntry = isDiagnosticsVariableEntry;
exports.isChatRequestFileEntry = isChatRequestFileEntry;
exports.isPromptFileVariableEntry = isPromptFileVariableEntry;
exports.isPromptTextVariableEntry = isPromptTextVariableEntry;
exports.isChatRequestVariableEntry = isChatRequestVariableEntry;
exports.isSCMHistoryItemVariableEntry = isSCMHistoryItemVariableEntry;
exports.isSCMHistoryItemChangeVariableEntry = isSCMHistoryItemChangeVariableEntry;
exports.isSCMHistoryItemChangeRangeVariableEntry = isSCMHistoryItemChangeRangeVariableEntry;
exports.isStringImplicitContextValue = isStringImplicitContextValue;
exports.toPromptFileVariableEntry = toPromptFileVariableEntry;
exports.toPromptTextVariableEntry = toPromptTextVariableEntry;
exports.toFileVariableEntry = toFileVariableEntry;
exports.toToolVariableEntry = toToolVariableEntry;
exports.toToolSetVariableEntry = toToolSetVariableEntry;
const codicons_js_1 = require("../../../../../base/common/codicons.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const themables_js_1 = require("../../../../../base/common/themables.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const languages_js_1 = require("../../../../../editor/common/languages.js");
const nls_js_1 = require("../../../../../nls.js");
var IDiagnosticVariableEntryFilterData;
(function (IDiagnosticVariableEntryFilterData) {
    IDiagnosticVariableEntryFilterData.icon = codicons_js_1.Codicon.error;
    function fromMarker(marker) {
        return {
            filterUri: marker.resource,
            owner: marker.owner,
            problemMessage: marker.message,
            filterRange: { startLineNumber: marker.startLineNumber, endLineNumber: marker.endLineNumber, startColumn: marker.startColumn, endColumn: marker.endColumn }
        };
    }
    IDiagnosticVariableEntryFilterData.fromMarker = fromMarker;
    function toEntry(data) {
        return {
            id: id(data),
            name: label(data),
            icon: IDiagnosticVariableEntryFilterData.icon,
            value: data,
            kind: 'diagnostic',
            ...data,
        };
    }
    IDiagnosticVariableEntryFilterData.toEntry = toEntry;
    function id(data) {
        return [data.filterUri, data.owner, data.filterSeverity, data.filterRange?.startLineNumber, data.filterRange?.startColumn].join(':');
    }
    IDiagnosticVariableEntryFilterData.id = id;
    function label(data) {
        if (data.problemMessage) {
            if (data.problemMessage.length < 30 /* TrimThreshold.MaxChars */) {
                return data.problemMessage;
            }
            // Trim the message, on a space if it would not lose too much
            // data (MaxSpaceLookback) or just blindly otherwise.
            const lastSpace = data.problemMessage.lastIndexOf(' ', 30 /* TrimThreshold.MaxChars */);
            if (lastSpace === -1 || lastSpace + 10 /* TrimThreshold.MaxSpaceLookback */ < 30 /* TrimThreshold.MaxChars */) {
                return data.problemMessage.substring(0, 30 /* TrimThreshold.MaxChars */) + '…';
            }
            return data.problemMessage.substring(0, lastSpace) + '…';
        }
        let labelStr = (0, nls_js_1.localize)('chat.attachment.problems.all', "All Problems");
        if (data.filterUri) {
            labelStr = (0, nls_js_1.localize)('chat.attachment.problems.inFile', "Problems in {0}", (0, resources_js_1.basename)(data.filterUri));
        }
        return labelStr;
    }
    IDiagnosticVariableEntryFilterData.label = label;
})(IDiagnosticVariableEntryFilterData || (exports.IDiagnosticVariableEntryFilterData = IDiagnosticVariableEntryFilterData = {}));
var IChatRequestVariableEntry;
(function (IChatRequestVariableEntry) {
    /**
     * Returns URI of the passed variant entry. Return undefined if not found.
     */
    function toUri(entry) {
        return uri_js_1.URI.isUri(entry.value)
            ? entry.value
            : (0, languages_js_1.isLocation)(entry.value)
                ? entry.value.uri
                : undefined;
    }
    IChatRequestVariableEntry.toUri = toUri;
})(IChatRequestVariableEntry || (exports.IChatRequestVariableEntry = IChatRequestVariableEntry = {}));
function isImplicitVariableEntry(obj) {
    return obj.kind === 'implicit';
}
function isStringVariableEntry(obj) {
    return obj.kind === 'string';
}
function isTerminalVariableEntry(obj) {
    return obj.kind === 'terminalCommand';
}
function isDebugVariableEntry(obj) {
    return obj.kind === 'debugVariable';
}
function isPasteVariableEntry(obj) {
    return obj.kind === 'paste';
}
function isWorkspaceVariableEntry(obj) {
    return obj.kind === 'workspace';
}
function isImageVariableEntry(obj) {
    return obj.kind === 'image';
}
function isNotebookOutputVariableEntry(obj) {
    return obj.kind === 'notebookOutput';
}
function isElementVariableEntry(obj) {
    return obj.kind === 'element';
}
function isDiagnosticsVariableEntry(obj) {
    return obj.kind === 'diagnostic';
}
function isChatRequestFileEntry(obj) {
    return obj.kind === 'file';
}
function isPromptFileVariableEntry(obj) {
    return obj.kind === 'promptFile';
}
function isPromptTextVariableEntry(obj) {
    return obj.kind === 'promptText';
}
function isChatRequestVariableEntry(obj) {
    const entry = obj;
    return typeof entry === 'object' &&
        entry !== null &&
        typeof entry.id === 'string' &&
        typeof entry.name === 'string';
}
function isSCMHistoryItemVariableEntry(obj) {
    return obj.kind === 'scmHistoryItem';
}
function isSCMHistoryItemChangeVariableEntry(obj) {
    return obj.kind === 'scmHistoryItemChange';
}
function isSCMHistoryItemChangeRangeVariableEntry(obj) {
    return obj.kind === 'scmHistoryItemChangeRange';
}
function isStringImplicitContextValue(value) {
    const asStringImplicitContextValue = value;
    return (typeof asStringImplicitContextValue === 'object' &&
        asStringImplicitContextValue !== null &&
        (typeof asStringImplicitContextValue.value === 'string' || typeof asStringImplicitContextValue.value === 'undefined') &&
        typeof asStringImplicitContextValue.name === 'string' &&
        themables_js_1.ThemeIcon.isThemeIcon(asStringImplicitContextValue.icon) &&
        uri_js_1.URI.isUri(asStringImplicitContextValue.uri));
}
var PromptFileVariableKind;
(function (PromptFileVariableKind) {
    PromptFileVariableKind["Instruction"] = "vscode.prompt.instructions.root";
    PromptFileVariableKind["InstructionReference"] = "vscode.prompt.instructions";
    PromptFileVariableKind["PromptFile"] = "vscode.prompt.file";
})(PromptFileVariableKind || (exports.PromptFileVariableKind = PromptFileVariableKind = {}));
/**
 * Utility to convert a {@link uri} to a chat variable entry.
 * The `id` of the chat variable can be one of the following:
 *
 * - `vscode.prompt.instructions__<URI>`: for all non-root prompt instructions references
 * - `vscode.prompt.instructions.root__<URI>`: for *root* prompt instructions references
 * - `vscode.prompt.file__<URI>`: for prompt file references
 *
 * @param uri A resource URI that points to a prompt instructions file.
 * @param kind The kind of the prompt file variable entry.
 */
function toPromptFileVariableEntry(uri, kind, originLabel, automaticallyAdded = false, toolReferences) {
    //  `id` for all `prompt files` starts with the well-defined part that the copilot extension(or other chatbot) can rely on
    return {
        id: `${kind}__${uri.toString()}`,
        name: `prompt:${(0, resources_js_1.basename)(uri)}`,
        value: uri,
        kind: 'promptFile',
        modelDescription: 'Prompt instructions file',
        isRoot: kind !== PromptFileVariableKind.InstructionReference,
        originLabel,
        toolReferences,
        automaticallyAdded
    };
}
function toPromptTextVariableEntry(content, automaticallyAdded = false, toolReferences) {
    return {
        id: `vscode.prompt.instructions.text`,
        name: `prompt:instructionsList`,
        value: content,
        kind: 'promptText',
        modelDescription: 'Prompt instructions list',
        automaticallyAdded,
        toolReferences
    };
}
function toFileVariableEntry(uri, range) {
    return {
        kind: 'file',
        value: range ? { uri, range } : uri,
        id: uri.toString() + (range?.toString() ?? ''),
        name: (0, resources_js_1.basename)(uri),
    };
}
function toToolVariableEntry(entry, range) {
    return {
        kind: 'tool',
        id: entry.id,
        icon: themables_js_1.ThemeIcon.isThemeIcon(entry.icon) ? entry.icon : undefined,
        name: entry.displayName,
        value: undefined,
        range
    };
}
function toToolSetVariableEntry(entry, range) {
    return {
        kind: 'toolset',
        id: entry.id,
        icon: entry.icon,
        name: entry.referenceName,
        value: Array.from(entry.getTools()).map(t => toToolVariableEntry(t)),
        range
    };
}
class ChatRequestVariableSet {
    constructor(entries) {
        this._ids = new Set();
        this._entries = [];
        if (entries) {
            this.add(...entries);
        }
    }
    add(...entry) {
        for (const e of entry) {
            if (!this._ids.has(e.id)) {
                this._ids.add(e.id);
                this._entries.push(e);
            }
        }
    }
    insertFirst(entry) {
        if (!this._ids.has(entry.id)) {
            this._ids.add(entry.id);
            this._entries.unshift(entry);
        }
    }
    remove(entry) {
        this._ids.delete(entry.id);
        this._entries = this._entries.filter(e => e.id !== entry.id);
    }
    has(entry) {
        return this._ids.has(entry.id);
    }
    asArray() {
        return this._entries.slice(0); // return a copy
    }
    get length() {
        return this._entries.length;
    }
}
exports.ChatRequestVariableSet = ChatRequestVariableSet;
