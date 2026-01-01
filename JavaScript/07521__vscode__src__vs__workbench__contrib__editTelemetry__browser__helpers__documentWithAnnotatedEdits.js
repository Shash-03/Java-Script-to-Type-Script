"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MinimizeEditsProcessor = exports.DiffService = exports.CombineStreamedChanges = exports.InlineSuggestEditSource = exports.EditSourceBase = exports.EditKeySourceData = exports.EditSourceData = exports.DocumentWithSourceAnnotatedEdits = void 0;
exports.createDocWithJustReason = createDocWithJustReason;
const async_js_1 = require("../../../../../base/common/async.js");
const cache_js_1 = require("../../../../../base/common/cache.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const stringEdit_js_1 = require("../../../../../editor/common/core/edits/stringEdit.js");
const utils_js_1 = require("./utils.js");
/**
 * Creates a document that is a delayed copy of the original document,
 * but with edits annotated with the source of the edit.
*/
class DocumentWithSourceAnnotatedEdits extends lifecycle_js_1.Disposable {
    constructor(_originalDoc) {
        super();
        this._originalDoc = _originalDoc;
        const v = this.value = (0, observable_js_1.observableValue)(this, _originalDoc.value.get());
        this._register((0, observable_js_1.runOnChange)(this._originalDoc.value, (val, _prevVal, edits) => {
            const eComposed = stringEdit_js_1.AnnotatedStringEdit.compose(edits.map(e => {
                const editSourceData = new EditSourceData(e.reason);
                return e.mapData(() => editSourceData);
            }));
            v.set(val, undefined, { edit: eComposed });
        }));
    }
    waitForQueue() {
        return Promise.resolve();
    }
}
exports.DocumentWithSourceAnnotatedEdits = DocumentWithSourceAnnotatedEdits;
/**
 * Only joins touching edits if the source and the metadata is the same (e.g. requestUuids must be equal).
*/
class EditSourceData {
    constructor(editSource) {
        this.editSource = editSource;
        this.key = this.editSource.toKey(1);
        this.source = EditSourceBase.create(this.editSource);
    }
    join(data) {
        if (this.editSource !== data.editSource) {
            return undefined;
        }
        return this;
    }
    toEditSourceData() {
        return new EditKeySourceData(this.key, this.source, this.editSource);
    }
}
exports.EditSourceData = EditSourceData;
class EditKeySourceData {
    constructor(key, source, representative) {
        this.key = key;
        this.source = source;
        this.representative = representative;
    }
    join(data) {
        if (this.key !== data.key) {
            return undefined;
        }
        if (this.source !== data.source) {
            return undefined;
        }
        // The representatives could be different! (But equal modulo key)
        return this;
    }
}
exports.EditKeySourceData = EditKeySourceData;
class EditSourceBase {
    static create(reason) {
        const data = reason.metadata;
        switch (data.source) {
            case 'reloadFromDisk':
                return this._cache.get(new ExternalEditSource());
            case 'inlineCompletionPartialAccept':
            case 'inlineCompletionAccept': {
                const type = 'type' in data ? data.type : undefined;
                if ('$nes' in data && data.$nes) {
                    return this._cache.get(new InlineSuggestEditSource('nes', data.$extensionId ?? '', data.$providerId ?? '', type));
                }
                return this._cache.get(new InlineSuggestEditSource('completion', data.$extensionId ?? '', data.$providerId ?? '', type));
            }
            case 'snippet':
                return this._cache.get(new IdeEditSource('suggest'));
            case 'unknown':
                if (!data.name) {
                    return this._cache.get(new UnknownEditSource());
                }
                switch (data.name) {
                    case 'formatEditsCommand':
                        return this._cache.get(new IdeEditSource('format'));
                }
                return this._cache.get(new UnknownEditSource());
            case 'Chat.applyEdits':
                return this._cache.get(new ChatEditSource('sidebar'));
            case 'inlineChat.applyEdits':
                return this._cache.get(new ChatEditSource('inline'));
            case 'cursor':
                return this._cache.get(new UserEditSource());
            default:
                return this._cache.get(new UnknownEditSource());
        }
    }
}
exports.EditSourceBase = EditSourceBase;
EditSourceBase._cache = new cache_js_1.CachedFunction({ getCacheKey: v => v.toString() }, (arg) => arg);
class InlineSuggestEditSource extends EditSourceBase {
    constructor(kind, extensionId, providerId, type) {
        super();
        this.kind = kind;
        this.extensionId = extensionId;
        this.providerId = providerId;
        this.type = type;
        this.category = 'ai';
        this.feature = 'inlineSuggest';
    }
    toString() { return `${this.category}/${this.feature}/${this.kind}/${this.extensionId}/${this.type}`; }
    getColor() { return '#00ff0033'; }
}
exports.InlineSuggestEditSource = InlineSuggestEditSource;
class ChatEditSource extends EditSourceBase {
    constructor(kind) {
        super();
        this.kind = kind;
        this.category = 'ai';
        this.feature = 'chat';
    }
    toString() { return `${this.category}/${this.feature}/${this.kind}`; }
    getColor() { return '#00ff0066'; }
}
class IdeEditSource extends EditSourceBase {
    constructor(feature) {
        super();
        this.feature = feature;
        this.category = 'ide';
    }
    toString() { return `${this.category}/${this.feature}`; }
    getColor() { return this.feature === 'format' ? '#0000ff33' : '#80808033'; }
}
class UserEditSource extends EditSourceBase {
    constructor() {
        super();
        this.category = 'user';
    }
    toString() { return this.category; }
    getColor() { return '#d3d3d333'; }
}
/** Caused by external tools that trigger a reload from disk */
class ExternalEditSource extends EditSourceBase {
    constructor() {
        super();
        this.category = 'external';
    }
    toString() { return this.category; }
    getColor() { return '#009ab254'; }
}
class UnknownEditSource extends EditSourceBase {
    constructor() {
        super();
        this.category = 'unknown';
    }
    toString() { return this.category; }
    getColor() { return '#ff000033'; }
}
class CombineStreamedChanges extends lifecycle_js_1.Disposable {
    constructor(_originalDoc, _instantiationService) {
        super();
        this._originalDoc = _originalDoc;
        this._instantiationService = _instantiationService;
        this._runStore = this._register(new lifecycle_js_1.DisposableStore());
        this._runQueue = Promise.resolve();
        this._diffService = this._instantiationService.createInstance(DiffService);
        this.value = this._value = (0, observable_js_1.observableValue)(this, _originalDoc.value.get());
        this._restart();
    }
    async _restart() {
        this._runStore.clear();
        const iterator = (0, utils_js_1.iterateObservableChanges)(this._originalDoc.value, this._runStore)[Symbol.asyncIterator]();
        const p = this._runQueue;
        this._runQueue = this._runQueue.then(() => this._run(iterator));
        await p;
    }
    async _run(iterator) {
        const reader = new async_js_1.AsyncReader(iterator);
        while (true) {
            let peeked = await reader.peek();
            if (peeked === async_js_1.AsyncReaderEndOfStream) {
                return;
            }
            else if (isChatEdit(peeked)) {
                const first = peeked;
                let last = first;
                let chatEdit = stringEdit_js_1.AnnotatedStringEdit.empty;
                do {
                    reader.readBufferedOrThrow();
                    last = peeked;
                    chatEdit = chatEdit.compose(stringEdit_js_1.AnnotatedStringEdit.compose(peeked.change.map(c => c.edit)));
                    const peekedOrUndefined = await reader.peekTimeout(1000);
                    if (!peekedOrUndefined) {
                        break;
                    }
                    peeked = peekedOrUndefined;
                } while (peeked !== async_js_1.AsyncReaderEndOfStream && isChatEdit(peeked));
                if (!chatEdit.isEmpty()) {
                    const data = chatEdit.replacements[0].data;
                    const diffEdit = await this._diffService.computeDiff(first.prevValue.value, last.value.value);
                    const edit = diffEdit.mapData(_e => data);
                    this._value.set(last.value, undefined, { edit });
                }
            }
            else {
                reader.readBufferedOrThrow();
                const e = stringEdit_js_1.AnnotatedStringEdit.compose(peeked.change.map(c => c.edit));
                this._value.set(peeked.value, undefined, { edit: e });
            }
        }
    }
    async waitForQueue() {
        await this._originalDoc.waitForQueue();
        await this._restart();
    }
}
exports.CombineStreamedChanges = CombineStreamedChanges;
class DiffService {
    constructor(_editorWorkerService) {
        this._editorWorkerService = _editorWorkerService;
    }
    async computeDiff(original, modified) {
        const diffEdit = await this._editorWorkerService.computeStringEditFromDiff(original, modified, { maxComputationTimeMs: 500 }, 'advanced');
        return diffEdit;
    }
}
exports.DiffService = DiffService;
function isChatEdit(next) {
    return next.change.every(c => c.edit.replacements.every(e => {
        if (e.data.source.category === 'ai' && e.data.source.feature === 'chat') {
            return true;
        }
        return false;
    }));
}
class MinimizeEditsProcessor extends lifecycle_js_1.Disposable {
    constructor(_originalDoc) {
        super();
        this._originalDoc = _originalDoc;
        const v = this.value = (0, observable_js_1.observableValue)(this, _originalDoc.value.get());
        let prevValue = this._originalDoc.value.get().value;
        this._register((0, observable_js_1.runOnChange)(this._originalDoc.value, (val, _prevVal, edits) => {
            const eComposed = stringEdit_js_1.AnnotatedStringEdit.compose(edits.map(e => e.edit));
            const e = eComposed.removeCommonSuffixAndPrefix(prevValue);
            prevValue = val.value;
            v.set(val, undefined, { edit: e });
        }));
    }
    async waitForQueue() {
        await this._originalDoc.waitForQueue();
    }
}
exports.MinimizeEditsProcessor = MinimizeEditsProcessor;
/**
 * Removing the metadata allows touching edits from the same source to merged, even if they were caused by different actions (e.g. two user edits).
 */
function createDocWithJustReason(docWithAnnotatedEdits, store) {
    const docWithJustReason = {
        value: (0, utils_js_1.mapObservableDelta)(docWithAnnotatedEdits.value, edit => ({ edit: edit.edit.mapData(d => d.data.toEditSourceData()) }), store),
        waitForQueue: () => docWithAnnotatedEdits.waitForQueue(),
    };
    return docWithJustReason;
}
