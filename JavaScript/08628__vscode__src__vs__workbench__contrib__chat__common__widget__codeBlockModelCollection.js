"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeBlockModelCollection = void 0;
const buffer_js_1 = require("../../../../../base/common/buffer.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const network_js_1 = require("../../../../../base/common/network.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const modesRegistry_js_1 = require("../../../../../editor/common/languages/modesRegistry.js");
const model_js_1 = require("../../../../../editor/common/model.js");
const annotations_js_1 = require("./annotations.js");
const chatService_js_1 = require("../chatService/chatService.js");
const chatViewModel_js_1 = require("../model/chatViewModel.js");
class CodeBlockModelCollection extends lifecycle_js_1.Disposable {
    constructor(tag, languageService, textModelService) {
        super();
        this.tag = tag;
        this.languageService = languageService;
        this.textModelService = textModelService;
        this._models = new Map();
        /**
         * Max number of models to keep in memory.
         *
         * Currently always maintains the most recently created models.
         */
        this.maxModelCount = 100;
        this._register(this.languageService.onDidChange(async () => {
            for (const entry of this._models.values()) {
                if (!entry.inLanguageId) {
                    continue;
                }
                const model = (await entry.model).object;
                const existingLanguageId = model.getLanguageId();
                if (!existingLanguageId || existingLanguageId === modesRegistry_js_1.PLAINTEXT_LANGUAGE_ID) {
                    this.trySetTextModelLanguage(entry.inLanguageId, model.textEditorModel);
                }
            }
        }));
    }
    dispose() {
        super.dispose();
        this.clear();
    }
    get(sessionResource, chat, codeBlockIndex) {
        const entry = this._models.get(this.getKey(sessionResource, chat, codeBlockIndex));
        if (!entry) {
            return;
        }
        return {
            model: entry.model.then(ref => ref.object.textEditorModel),
            vulns: entry.vulns,
            codemapperUri: entry.codemapperUri,
            isEdit: entry.isEdit,
        };
    }
    getOrCreate(sessionResource, chat, codeBlockIndex) {
        const existing = this.get(sessionResource, chat, codeBlockIndex);
        if (existing) {
            return existing;
        }
        const uri = this.getCodeBlockUri(sessionResource, chat, codeBlockIndex);
        const model = this.textModelService.createModelReference(uri);
        this._models.set(this.getKey(sessionResource, chat, codeBlockIndex), {
            model: model,
            vulns: [],
            inLanguageId: undefined,
            codemapperUri: undefined,
        });
        while (this._models.size > this.maxModelCount) {
            const first = iterator_js_1.Iterable.first(this._models.keys());
            if (!first) {
                break;
            }
            this.delete(first);
        }
        return { model: model.then(x => x.object.textEditorModel), vulns: [], codemapperUri: undefined };
    }
    delete(key) {
        const entry = this._models.get(key);
        if (!entry) {
            return;
        }
        entry.model.then(ref => ref.dispose());
        this._models.delete(key);
    }
    clear() {
        this._models.forEach(async (entry) => await entry.model.then(ref => ref.dispose()));
        this._models.clear();
    }
    updateSync(sessionResource, chat, codeBlockIndex, content) {
        const entry = this.getOrCreate(sessionResource, chat, codeBlockIndex);
        this.updateInternalCodeBlockEntry(content, sessionResource, chat, codeBlockIndex);
        return this.get(sessionResource, chat, codeBlockIndex) ?? entry;
    }
    markCodeBlockCompleted(sessionResource, chat, codeBlockIndex) {
        const entry = this._models.get(this.getKey(sessionResource, chat, codeBlockIndex));
        if (!entry) {
            return;
        }
        // TODO: fill this in once we've implemented https://github.com/microsoft/vscode/issues/232538
    }
    async update(sessionResource, chat, codeBlockIndex, content) {
        const entry = this.getOrCreate(sessionResource, chat, codeBlockIndex);
        const newText = this.updateInternalCodeBlockEntry(content, sessionResource, chat, codeBlockIndex);
        const textModel = await entry.model;
        if (!textModel || textModel.isDisposed()) {
            // Somehow we get an undefined textModel sometimes - #237782
            return entry;
        }
        if (content.languageId) {
            this.trySetTextModelLanguage(content.languageId, textModel);
        }
        const currentText = textModel.getValue(model_js_1.EndOfLinePreference.LF);
        if (newText === currentText) {
            return entry;
        }
        if (newText.startsWith(currentText)) {
            const text = newText.slice(currentText.length);
            const lastLine = textModel.getLineCount();
            const lastCol = textModel.getLineMaxColumn(lastLine);
            textModel.applyEdits([{ range: new range_js_1.Range(lastLine, lastCol, lastLine, lastCol), text }]);
        }
        else {
            // console.log(`Failed to optimize setText`);
            textModel.setValue(newText);
        }
        return entry;
    }
    updateInternalCodeBlockEntry(content, sessionResource, chat, codeBlockIndex) {
        const entry = this._models.get(this.getKey(sessionResource, chat, codeBlockIndex));
        if (entry) {
            entry.inLanguageId = content.languageId;
        }
        const extractedVulns = (0, annotations_js_1.extractVulnerabilitiesFromText)(content.text);
        let newText = fixCodeText(extractedVulns.newText, content.languageId);
        if (entry) {
            entry.vulns = extractedVulns.vulnerabilities;
        }
        const codeblockUri = (0, annotations_js_1.extractCodeblockUrisFromText)(newText);
        if (codeblockUri) {
            if (entry) {
                entry.codemapperUri = codeblockUri.uri;
                entry.isEdit = codeblockUri.isEdit;
            }
            newText = codeblockUri.textWithoutResult;
        }
        if (content.isComplete) {
            this.markCodeBlockCompleted(sessionResource, chat, codeBlockIndex);
        }
        return newText;
    }
    trySetTextModelLanguage(inLanguageId, textModel) {
        const vscodeLanguageId = this.languageService.getLanguageIdByLanguageName(inLanguageId);
        if (vscodeLanguageId && vscodeLanguageId !== textModel.getLanguageId()) {
            textModel.setLanguage(vscodeLanguageId);
        }
    }
    getKey(sessionResource, chat, index) {
        return `${sessionResource.toString()}/${chat.id}/${index}`;
    }
    getCodeBlockUri(sessionResource, chat, index) {
        const metadata = this.getUriMetaData(chat);
        const indexPart = this.tag ? `${this.tag}-${index}` : `${index}`;
        const encodedSessionId = (0, buffer_js_1.encodeBase64)(buffer_js_1.VSBuffer.wrap(new TextEncoder().encode(sessionResource.toString())), false, true);
        return uri_js_1.URI.from({
            scheme: network_js_1.Schemas.vscodeChatCodeBlock,
            authority: encodedSessionId,
            path: `/${chat.id}/${indexPart}`,
            fragment: metadata ? JSON.stringify(metadata) : undefined,
        });
    }
    getUriMetaData(chat) {
        if (!(0, chatViewModel_js_1.isResponseVM)(chat)) {
            return undefined;
        }
        return {
            references: chat.contentReferences.map(ref => {
                if (typeof ref.reference === 'string') {
                    return;
                }
                const uriOrLocation = (0, chatService_js_1.isChatContentVariableReference)(ref.reference) ?
                    ref.reference.value :
                    ref.reference;
                if (!uriOrLocation) {
                    return;
                }
                if (uri_js_1.URI.isUri(uriOrLocation)) {
                    return {
                        uri: uriOrLocation.toJSON()
                    };
                }
                return {
                    uri: uriOrLocation.uri.toJSON(),
                    range: uriOrLocation.range,
                };
            })
        };
    }
}
exports.CodeBlockModelCollection = CodeBlockModelCollection;
function fixCodeText(text, languageId) {
    if (languageId === 'php') {
        // <?php or short tag version <?
        if (!text.trim().startsWith('<?')) {
            return `<?php\n${text}`;
        }
    }
    return text;
}
