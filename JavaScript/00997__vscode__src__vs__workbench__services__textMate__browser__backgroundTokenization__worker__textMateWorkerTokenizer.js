"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TextMateWorkerTokenizer = void 0;
const amdX_js_1 = require("../../../../../../amdX.js");
const async_js_1 = require("../../../../../../base/common/async.js");
const observable_js_1 = require("../../../../../../base/common/observable.js");
const platform_js_1 = require("../../../../../../base/common/platform.js");
const lineRange_js_1 = require("../../../../../../editor/common/core/ranges/lineRange.js");
const mirrorTextModel_js_1 = require("../../../../../../editor/common/model/mirrorTextModel.js");
const textModelTokens_js_1 = require("../../../../../../editor/common/model/textModelTokens.js");
const contiguousMultilineTokensBuilder_js_1 = require("../../../../../../editor/common/tokens/contiguousMultilineTokensBuilder.js");
const lineTokens_js_1 = require("../../../../../../editor/common/tokens/lineTokens.js");
const textMateTokenizationSupport_js_1 = require("../../tokenizationSupport/textMateTokenizationSupport.js");
const tokenizationSupportWithLineLimit_js_1 = require("../../tokenizationSupport/tokenizationSupportWithLineLimit.js");
const lifecycle_js_1 = require("../../../../../../base/common/lifecycle.js");
const textModelEvents_js_1 = require("../../../../../../editor/common/textModelEvents.js");
const annotations_js_1 = require("../../../../../../editor/common/model/tokens/annotations.js");
const offsetRange_js_1 = require("../../../../../../editor/common/core/ranges/offsetRange.js");
class TextMateWorkerTokenizer extends mirrorTextModel_js_1.MirrorTextModel {
    constructor(uri, lines, eol, versionId, _host, _languageId, _encodedLanguageId, maxTokenizationLineLength) {
        super(uri, lines, eol, versionId);
        this._host = _host;
        this._languageId = _languageId;
        this._encodedLanguageId = _encodedLanguageId;
        this._tokenizerWithStateStore = null;
        this._isDisposed = false;
        this._maxTokenizationLineLength = (0, observable_js_1.observableValue)(this, -1);
        this._tokenizeDebouncer = new async_js_1.RunOnceScheduler(() => this._tokenize(), 10);
        this._maxTokenizationLineLength.set(maxTokenizationLineLength, undefined);
        this._resetTokenization();
    }
    dispose() {
        this._isDisposed = true;
        super.dispose();
    }
    onLanguageId(languageId, encodedLanguageId) {
        this._languageId = languageId;
        this._encodedLanguageId = encodedLanguageId;
        this._resetTokenization();
    }
    onEvents(e) {
        super.onEvents(e);
        this._tokenizerWithStateStore?.store.acceptChanges(e.changes);
        this._tokenizeDebouncer.schedule();
    }
    acceptMaxTokenizationLineLength(maxTokenizationLineLength) {
        this._maxTokenizationLineLength.set(maxTokenizationLineLength, undefined);
    }
    retokenize(startLineNumber, endLineNumberExclusive) {
        if (this._tokenizerWithStateStore) {
            this._tokenizerWithStateStore.store.invalidateEndStateRange(new lineRange_js_1.LineRange(startLineNumber, endLineNumberExclusive));
            this._tokenizeDebouncer.schedule();
        }
    }
    async _resetTokenization() {
        this._tokenizerWithStateStore = null;
        const languageId = this._languageId;
        const encodedLanguageId = this._encodedLanguageId;
        const r = await this._host.getOrCreateGrammar(languageId, encodedLanguageId);
        if (this._isDisposed || languageId !== this._languageId || encodedLanguageId !== this._encodedLanguageId || !r) {
            return;
        }
        if (r.grammar) {
            const tokenizationSupport = new tokenizationSupportWithLineLimit_js_1.TokenizationSupportWithLineLimit(this._encodedLanguageId, new textMateTokenizationSupport_js_1.TextMateTokenizationSupport(r.grammar, r.initialState, false, undefined, () => false, (timeMs, lineLength, isRandomSample) => {
                this._host.reportTokenizationTime(timeMs, languageId, r.sourceExtensionId, lineLength, isRandomSample);
            }, false), lifecycle_js_1.Disposable.None, this._maxTokenizationLineLength);
            this._tokenizerWithStateStore = new textModelTokens_js_1.TokenizerWithStateStore(this._lines.length, tokenizationSupport);
        }
        else {
            this._tokenizerWithStateStore = null;
        }
        this._tokenize();
    }
    async _tokenize() {
        if (this._isDisposed || !this._tokenizerWithStateStore) {
            return;
        }
        if (!this._diffStateStacksRefEqFn) {
            const { diffStateStacksRefEq } = await (0, amdX_js_1.importAMDNodeModule)('vscode-textmate', 'release/main.js');
            this._diffStateStacksRefEqFn = diffStateStacksRefEq;
        }
        const startTime = new Date().getTime();
        while (true) {
            let tokenizedLines = 0;
            const tokenBuilder = new contiguousMultilineTokensBuilder_js_1.ContiguousMultilineTokensBuilder();
            const stateDeltaBuilder = new StateDeltaBuilder();
            const fontTokensUpdate = [];
            while (true) {
                const lineToTokenize = this._tokenizerWithStateStore.getFirstInvalidLine();
                if (lineToTokenize === null || tokenizedLines > 200) {
                    break;
                }
                tokenizedLines++;
                const text = this._lines[lineToTokenize.lineNumber - 1];
                const r = this._tokenizerWithStateStore.tokenizationSupport.tokenizeEncoded(text, true, lineToTokenize.startState);
                if (this._tokenizerWithStateStore.store.setEndState(lineToTokenize.lineNumber, r.endState)) {
                    const delta = this._diffStateStacksRefEqFn(lineToTokenize.startState, r.endState);
                    stateDeltaBuilder.setState(lineToTokenize.lineNumber, delta);
                }
                else {
                    stateDeltaBuilder.setState(lineToTokenize.lineNumber, null);
                }
                lineTokens_js_1.LineTokens.convertToEndOffset(r.tokens, text.length);
                tokenBuilder.add(lineToTokenize.lineNumber, r.tokens);
                fontTokensUpdate.push(...this._getFontTokensUpdate(lineToTokenize.lineNumber, r));
                const deltaMs = new Date().getTime() - startTime;
                if (deltaMs > 20) {
                    // yield to check for changes
                    break;
                }
            }
            if (tokenizedLines === 0) {
                break;
            }
            const fontUpdate = annotations_js_1.AnnotationsUpdate.create(fontTokensUpdate);
            const serializedFontUpdate = fontUpdate.serialize((0, textModelEvents_js_1.serializeFontTokenOptions)());
            const stateDeltas = stateDeltaBuilder.getStateDeltas();
            this._host.setTokensAndStates(this._versionId, tokenBuilder.serialize(), serializedFontUpdate, stateDeltas);
            const deltaMs = new Date().getTime() - startTime;
            if (deltaMs > 20) {
                // yield to check for changes
                (0, platform_js_1.setTimeout0)(() => this._tokenize());
                return;
            }
        }
    }
    _getFontTokensUpdate(lineNumber, r) {
        const fontTokens = [];
        const offsetAtLineStart = this._getOffsetAtLineStart(lineNumber);
        const offsetAtNextLineStart = this._getOffsetAtLineStart(lineNumber + 1);
        const offsetAtLineEnd = offsetAtNextLineStart > 0 ? offsetAtNextLineStart - 1 : 0;
        fontTokens.push({
            range: new offsetRange_js_1.OffsetRange(offsetAtLineStart, offsetAtLineEnd),
            annotation: undefined
        });
        if (r.fontInfo.length) {
            for (const fontInfo of r.fontInfo) {
                const offsetAtLineStart = this._getOffsetAtLineStart(lineNumber);
                fontTokens.push({
                    range: new offsetRange_js_1.OffsetRange(offsetAtLineStart + fontInfo.startIndex, offsetAtLineStart + fontInfo.endIndex),
                    annotation: {
                        fontFamily: fontInfo.fontFamily ?? undefined,
                        fontSize: fontInfo.fontSize ?? undefined,
                        lineHeight: fontInfo.lineHeight ?? undefined
                    }
                });
            }
        }
        return fontTokens;
    }
    _getOffsetAtLineStart(lineNumber) {
        this._ensureLineStarts();
        return lineNumber - 1 > 0 ? this._lineStarts.getPrefixSum(lineNumber - 2) : 0;
    }
}
exports.TextMateWorkerTokenizer = TextMateWorkerTokenizer;
class StateDeltaBuilder {
    constructor() {
        this._lastStartLineNumber = -1;
        this._stateDeltas = [];
    }
    setState(lineNumber, stackDiff) {
        if (lineNumber === this._lastStartLineNumber + 1) {
            this._stateDeltas[this._stateDeltas.length - 1].stateDeltas.push(stackDiff);
        }
        else {
            this._stateDeltas.push({ startLineNumber: lineNumber, stateDeltas: [stackDiff] });
        }
        this._lastStartLineNumber = lineNumber;
    }
    getStateDeltas() {
        return this._stateDeltas;
    }
}
