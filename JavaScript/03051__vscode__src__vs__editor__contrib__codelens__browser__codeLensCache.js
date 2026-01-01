"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeLensCache = exports.ICodeLensCache = void 0;
const event_js_1 = require("../../../../base/common/event.js");
const map_js_1 = require("../../../../base/common/map.js");
const range_js_1 = require("../../../common/core/range.js");
const codelens_js_1 = require("./codelens.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const window_js_1 = require("../../../../base/browser/window.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
exports.ICodeLensCache = (0, instantiation_js_1.createDecorator)('ICodeLensCache');
class CacheItem {
    constructor(lineCount, data) {
        this.lineCount = lineCount;
        this.data = data;
    }
}
class CodeLensCache {
    constructor(storageService) {
        this._fakeProvider = new class {
            provideCodeLenses() {
                throw new Error('not supported');
            }
        };
        this._cache = new map_js_1.LRUCache(20, 0.75);
        // remove old data
        const oldkey = 'codelens/cache';
        (0, dom_js_1.runWhenWindowIdle)(window_js_1.mainWindow, () => storageService.remove(oldkey, storage_js_1.StorageScope.WORKSPACE));
        // restore lens data on start
        const key = 'codelens/cache2';
        const raw = storageService.get(key, storage_js_1.StorageScope.WORKSPACE, '{}');
        this._deserialize(raw);
        // store lens data on shutdown
        const onWillSaveStateBecauseOfShutdown = event_js_1.Event.filter(storageService.onWillSaveState, e => e.reason === storage_js_1.WillSaveStateReason.SHUTDOWN);
        event_js_1.Event.once(onWillSaveStateBecauseOfShutdown)(e => {
            storageService.store(key, this._serialize(), storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE);
        });
    }
    put(model, data) {
        // create a copy of the model that is without command-ids
        // but with comand-labels
        const copyItems = data.lenses.map((item) => {
            return {
                range: item.symbol.range,
                command: item.symbol.command && { id: '', title: item.symbol.command?.title },
            };
        });
        const copyModel = new codelens_js_1.CodeLensModel();
        copyModel.add({ lenses: copyItems }, this._fakeProvider);
        const item = new CacheItem(model.getLineCount(), copyModel);
        this._cache.set(model.uri.toString(), item);
    }
    get(model) {
        const item = this._cache.get(model.uri.toString());
        return item && item.lineCount === model.getLineCount() ? item.data : undefined;
    }
    delete(model) {
        this._cache.delete(model.uri.toString());
    }
    // --- persistence
    _serialize() {
        const data = Object.create(null);
        for (const [key, value] of this._cache) {
            const lines = new Set();
            for (const d of value.data.lenses) {
                lines.add(d.symbol.range.startLineNumber);
            }
            data[key] = {
                lineCount: value.lineCount,
                lines: [...lines.values()]
            };
        }
        return JSON.stringify(data);
    }
    _deserialize(raw) {
        try {
            const data = JSON.parse(raw);
            for (const key in data) {
                const element = data[key];
                const lenses = [];
                for (const line of element.lines) {
                    lenses.push({ range: new range_js_1.Range(line, 1, line, 11) });
                }
                const model = new codelens_js_1.CodeLensModel();
                model.add({ lenses }, this._fakeProvider);
                this._cache.set(key, new CacheItem(element.lineCount, model));
            }
        }
        catch {
            // ignore...
        }
    }
}
exports.CodeLensCache = CodeLensCache;
(0, extensions_js_1.registerSingleton)(exports.ICodeLensCache, CodeLensCache, extensions_js_1.InstantiationType.Delayed);
