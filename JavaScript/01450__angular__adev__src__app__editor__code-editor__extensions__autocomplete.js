"use strict";
/*!
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAutocompleteExtension = void 0;
const autocomplete_1 = require("@codemirror/autocomplete");
const rxjs_1 = require("rxjs");
const actions_1 = require("../workers/enums/actions");
// Factory method for autocomplete extension.
const getAutocompleteExtension = (emitter, currentFile, sendRequestToTsVfs) => {
    return (0, autocomplete_1.autocompletion)({
        activateOnTyping: true,
        override: [
            async (context) => {
                try {
                    const contextPositions = context.state.wordAt(context.pos);
                    sendRequestToTsVfs({
                        action: actions_1.TsVfsWorkerActions.AUTOCOMPLETE_REQUEST,
                        data: {
                            file: currentFile().filename,
                            position: context.pos,
                            from: contextPositions?.from,
                            to: contextPositions?.to,
                            content: context.state.doc.toString(),
                        },
                    });
                    const completions = await new Promise((resolve) => {
                        emitter
                            .pipe((0, rxjs_1.filter)((event) => event.action === actions_1.TsVfsWorkerActions.AUTOCOMPLETE_RESPONSE), (0, rxjs_1.take)(1))
                            .subscribe((message) => {
                            resolve(message.data);
                        });
                    });
                    if (!completions) {
                        return null;
                    }
                    const completionSource = (0, autocomplete_1.completeFromList)(completions.map((completionItem) => {
                        const suggestions = {
                            type: completionItem.kind,
                            label: completionItem.name,
                            boost: 1 / Number(completionItem.sortText),
                            detail: completionItem?.codeActions?.[0]?.description,
                            apply: (view, completion, from, to) => applyWithCodeAction(view, { ...completion, ...completionItem }, from, to),
                        };
                        return suggestions;
                    }));
                    return completionSource(context);
                }
                catch (e) {
                    return null;
                }
            },
        ],
    });
};
exports.getAutocompleteExtension = getAutocompleteExtension;
const applyWithCodeAction = (view, completion, from, to) => {
    const transactionSpecs = [
        (0, autocomplete_1.insertCompletionText)(view.state, completion.label, from, to),
    ];
    if (completion.codeActions?.length) {
        const { span, newText } = completion.codeActions[0].changes[0].textChanges[0];
        transactionSpecs.push((0, autocomplete_1.insertCompletionText)(view.state, newText, span.start, span.start + span.length));
    }
    view.dispatch(...transactionSpecs, 
    // avoid moving cursor to the autocompleted text
    { selection: view.state.selection });
    // Manually close the autocomplete picker after applying the completion
    (0, autocomplete_1.closeCompletion)(view);
};
