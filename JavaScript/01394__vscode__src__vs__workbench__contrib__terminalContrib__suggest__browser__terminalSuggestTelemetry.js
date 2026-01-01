"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalSuggestTelemetry = void 0;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const types_js_1 = require("../../../../../base/common/types.js");
const terminalCompletionItem_js_1 = require("./terminalCompletionItem.js");
class TerminalSuggestTelemetry extends lifecycle_js_1.Disposable {
    constructor(commandDetection, _promptInputModel, _telemetryService) {
        super();
        this._promptInputModel = _promptInputModel;
        this._telemetryService = _telemetryService;
        this._kindMap = new Map([
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.File, 'File'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Folder, 'Folder'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Method, 'Method'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Alias, 'Alias'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Argument, 'Argument'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Option, 'Option'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.OptionValue, 'Option Value'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.Flag, 'Flag'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestion, 'Inline Suggestion'],
            [terminalCompletionItem_js_1.TerminalCompletionItemKind.InlineSuggestionAlwaysOnTop, 'Inline Suggestion'],
        ]);
        this._register(commandDetection.onCommandFinished((e) => {
            this._sendTelemetryInfo(false, e.exitCode);
            this._acceptedCompletions = undefined;
        }));
        this._register(this._promptInputModel.onDidInterrupt(() => {
            this._sendTelemetryInfo(true);
            this._acceptedCompletions = undefined;
        }));
    }
    acceptCompletion(sessionId, completion, commandLine) {
        if (!completion || !commandLine) {
            this._acceptedCompletions = undefined;
            return;
        }
        this._acceptedCompletions = this._acceptedCompletions || [];
        this._acceptedCompletions.push({ label: (0, types_js_1.isString)(completion.label) ? completion.label : completion.label.label, kind: this._kindMap.get(completion.kind), sessionId, provider: completion.provider });
    }
    /**
     * Logs the latency (ms) from completion request to completions shown.
     * @param sessionId The terminal session ID
     * @param latency The measured latency in ms
     * @param firstShownFor Object indicating if completions have been shown for window/shell
     */
    logCompletionLatency(sessionId, latency, firstShownFor) {
        this._telemetryService.publicLog2('terminal.suggest.completionLatency', {
            terminalSessionId: sessionId,
            latency,
            firstWindow: firstShownFor.window,
            firstShell: firstShownFor.shell
        });
    }
    _sendTelemetryInfo(fromInterrupt, exitCode) {
        const commandLine = this._promptInputModel?.value;
        for (const completion of this._acceptedCompletions || []) {
            const label = completion?.label;
            const kind = completion?.kind;
            const provider = completion?.provider;
            if (label === undefined || commandLine === undefined || kind === undefined || provider === undefined) {
                return;
            }
            let outcome;
            if (fromInterrupt) {
                outcome = "Interrupted" /* CompletionOutcome.Interrupted */;
            }
            else if (commandLine.trim() && commandLine.includes(label)) {
                outcome = "Accepted" /* CompletionOutcome.Accepted */;
            }
            else if (inputContainsFirstHalfOfLabel(commandLine, label)) {
                outcome = "AcceptedWithEdit" /* CompletionOutcome.AcceptedWithEdit */;
            }
            else {
                outcome = "Deleted" /* CompletionOutcome.Deleted */;
            }
            this._telemetryService.publicLog2('terminal.suggest.acceptedCompletion', {
                kind,
                outcome,
                exitCode,
                terminalSessionId: completion.sessionId,
                provider
            });
        }
    }
}
exports.TerminalSuggestTelemetry = TerminalSuggestTelemetry;
function inputContainsFirstHalfOfLabel(commandLine, label) {
    return commandLine.includes(label.substring(0, Math.ceil(label.length / 2)));
}
