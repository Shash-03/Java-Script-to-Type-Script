"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotebookDocumentMetadataTextModel = void 0;
exports.getFormattedNotebookMetadataJSON = getFormattedNotebookMetadataJSON;
const jsonFormatter_js_1 = require("../../../../../base/common/jsonFormatter.js");
const notebookCommon_js_1 = require("../notebookCommon.js");
const hash_js_1 = require("../../../../../base/common/hash.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const model_js_1 = require("../../../../../editor/common/model.js");
const event_js_1 = require("../../../../../base/common/event.js");
const range_js_1 = require("../../../../../editor/common/core/range.js");
const textModel_js_1 = require("../../../../../editor/common/model/textModel.js");
function getFormattedNotebookMetadataJSON(transientMetadata, metadata) {
    let filteredMetadata = {};
    if (transientMetadata) {
        const keys = new Set([...Object.keys(metadata)]);
        for (const key of keys) {
            if (!(transientMetadata[key])) {
                filteredMetadata[key] = metadata[key];
            }
        }
    }
    else {
        filteredMetadata = metadata;
    }
    const metadataSource = (0, jsonFormatter_js_1.toFormattedString)(filteredMetadata, {});
    return metadataSource;
}
class NotebookDocumentMetadataTextModel extends lifecycle_js_1.Disposable {
    get metadata() {
        return this.notebookModel.metadata;
    }
    get textBuffer() {
        if (this._textBuffer) {
            return this._textBuffer;
        }
        const source = getFormattedNotebookMetadataJSON(this.notebookModel.transientOptions.transientDocumentMetadata, this.metadata);
        this._textBuffer = this._register((0, textModel_js_1.createTextBuffer)(source, model_js_1.DefaultEndOfLine.LF).textBuffer);
        this._register(this._textBuffer.onDidChangeContent(() => {
            this._onDidChange.fire();
        }));
        return this._textBuffer;
    }
    constructor(notebookModel) {
        super();
        this.notebookModel = notebookModel;
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
        this._textBufferHash = null;
        this.uri = notebookCommon_js_1.NotebookMetadataUri.generate(this.notebookModel.uri);
        this._register(this.notebookModel.onDidChangeContent((e) => {
            if (e.rawEvents.some(event => event.kind === notebookCommon_js_1.NotebookCellsChangeType.ChangeDocumentMetadata || event.kind === notebookCommon_js_1.NotebookCellsChangeType.ModelChange)) {
                this._textBuffer?.dispose();
                this._textBuffer = undefined;
                this._textBufferHash = null;
                this._onDidChange.fire();
            }
        }));
    }
    getHash() {
        if (this._textBufferHash !== null) {
            return this._textBufferHash;
        }
        const shaComputer = new hash_js_1.StringSHA1();
        const snapshot = this.textBuffer.createSnapshot(false);
        let text;
        while ((text = snapshot.read())) {
            shaComputer.update(text);
        }
        this._textBufferHash = shaComputer.digest();
        return this._textBufferHash;
    }
    getValue() {
        const fullRange = this.getFullModelRange();
        const eol = this.textBuffer.getEOL();
        if (eol === '\n') {
            return this.textBuffer.getValueInRange(fullRange, model_js_1.EndOfLinePreference.LF);
        }
        else {
            return this.textBuffer.getValueInRange(fullRange, model_js_1.EndOfLinePreference.CRLF);
        }
    }
    getFullModelRange() {
        const lineCount = this.textBuffer.getLineCount();
        return new range_js_1.Range(1, 1, lineCount, this.textBuffer.getLineLength(lineCount) + 1);
    }
}
exports.NotebookDocumentMetadataTextModel = NotebookDocumentMetadataTextModel;
