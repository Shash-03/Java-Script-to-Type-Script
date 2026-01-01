"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.SnippetCodeActions = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const selection_js_1 = require("../../../../editor/common/core/selection.js");
const types_js_1 = require("../../../../editor/contrib/codeAction/common/types.js");
const nls_js_1 = require("../../../../nls.js");
const fileTemplateSnippets_js_1 = require("./commands/fileTemplateSnippets.js");
const surroundWithSnippet_js_1 = require("./commands/surroundWithSnippet.js");
class SurroundWithSnippetCodeActionProvider {
    constructor(_snippetService) {
        this._snippetService = _snippetService;
    }
    async provideCodeActions(model, range) {
        if (range.isEmpty()) {
            return undefined;
        }
        const position = selection_js_1.Selection.isISelection(range) ? range.getPosition() : range.getStartPosition();
        const snippets = await (0, surroundWithSnippet_js_1.getSurroundableSnippets)(this._snippetService, model, position, false);
        if (!snippets.length) {
            return undefined;
        }
        const actions = [];
        for (const snippet of snippets) {
            if (actions.length >= SurroundWithSnippetCodeActionProvider._MAX_CODE_ACTIONS) {
                actions.push(SurroundWithSnippetCodeActionProvider._overflowCommandCodeAction);
                break;
            }
            actions.push({
                title: (0, nls_js_1.localize)('codeAction', "{0}", snippet.name),
                kind: types_js_1.CodeActionKind.SurroundWith.value,
                edit: asWorkspaceEdit(model, range, snippet)
            });
        }
        return {
            actions,
            dispose() { }
        };
    }
}
SurroundWithSnippetCodeActionProvider._MAX_CODE_ACTIONS = 4;
SurroundWithSnippetCodeActionProvider._overflowCommandCodeAction = {
    kind: types_js_1.CodeActionKind.SurroundWith.value,
    title: (0, nls_js_1.localize)('more', "More..."),
    command: {
        id: surroundWithSnippet_js_1.SurroundWithSnippetEditorAction.options.id,
        title: surroundWithSnippet_js_1.SurroundWithSnippetEditorAction.options.title.value,
    },
};
class FileTemplateCodeActionProvider {
    constructor(_snippetService) {
        this._snippetService = _snippetService;
        this.providedCodeActionKinds = [types_js_1.CodeActionKind.SurroundWith.value];
    }
    async provideCodeActions(model) {
        if (model.getValueLength() !== 0) {
            return undefined;
        }
        const snippets = await this._snippetService.getSnippets(model.getLanguageId(), { fileTemplateSnippets: true, includeNoPrefixSnippets: true });
        const actions = [];
        for (const snippet of snippets) {
            if (actions.length >= FileTemplateCodeActionProvider._MAX_CODE_ACTIONS) {
                actions.push(FileTemplateCodeActionProvider._overflowCommandCodeAction);
                break;
            }
            actions.push({
                title: (0, nls_js_1.localize)('title', 'Start with: {0}', snippet.name),
                kind: types_js_1.CodeActionKind.SurroundWith.value,
                edit: asWorkspaceEdit(model, model.getFullModelRange(), snippet)
            });
        }
        return {
            actions,
            dispose() { }
        };
    }
}
FileTemplateCodeActionProvider._MAX_CODE_ACTIONS = 4;
FileTemplateCodeActionProvider._overflowCommandCodeAction = {
    title: (0, nls_js_1.localize)('overflow.start.title', 'Start with Snippet'),
    kind: types_js_1.CodeActionKind.SurroundWith.value,
    command: {
        id: fileTemplateSnippets_js_1.ApplyFileSnippetAction.Id,
        title: ''
    }
};
function asWorkspaceEdit(model, range, snippet) {
    return {
        edits: [{
                versionId: model.getVersionId(),
                resource: model.uri,
                textEdit: {
                    range,
                    text: snippet.body,
                    insertAsSnippet: true,
                }
            }]
    };
}
class SnippetCodeActions {
    constructor(instantiationService, languageFeaturesService, configService) {
        this._store = new lifecycle_js_1.DisposableStore();
        const setting = 'editor.snippets.codeActions.enabled';
        const sessionStore = new lifecycle_js_1.DisposableStore();
        const update = () => {
            sessionStore.clear();
            if (configService.getValue(setting)) {
                sessionStore.add(languageFeaturesService.codeActionProvider.register('*', instantiationService.createInstance(SurroundWithSnippetCodeActionProvider)));
                sessionStore.add(languageFeaturesService.codeActionProvider.register('*', instantiationService.createInstance(FileTemplateCodeActionProvider)));
            }
        };
        update();
        this._store.add(configService.onDidChangeConfiguration(e => e.affectsConfiguration(setting) && update()));
        this._store.add(sessionStore);
    }
    dispose() {
        this._store.dispose();
    }
}
exports.SnippetCodeActions = SnippetCodeActions;
