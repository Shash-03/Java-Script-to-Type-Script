"use strict";
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchHistory = exports.MAX_RECENT_HISTORY_SIZE = exports.SEARCH_HISTORY_LS_KEY = void 0;
const core_1 = require("@angular/core");
const providers_1 = require("../providers");
// Add version postfix to the key in case (if ever) the data model changes in the future.
exports.SEARCH_HISTORY_LS_KEY = 'docs-search-history-v1';
exports.MAX_RECENT_HISTORY_SIZE = 10;
function cleanUpHtml(label) {
    return (label || '').replace(/<\/?mark>/g, '');
}
let SearchHistory = (() => {
    let _classDecorators = [(0, core_1.Injectable)({ providedIn: 'root' })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var SearchHistory = _classThis = class {
        constructor() {
            this.localStorage = (0, core_1.inject)(providers_1.LOCAL_STORAGE);
            this.history = (0, core_1.signal)(new Map());
            this.allItems = (0, core_1.computed)(() => Array.from(this.history().values()).sort((a, b) => b.createdAt - a.createdAt));
            this.items = (0, core_1.computed)(() => ({
                recent: this.allItems().filter((v) => !v.isFavorite),
                favorite: this.allItems().filter((v) => v.isFavorite),
            }));
            this.hasItems = (0, core_1.computed)(() => this.allItems().length > 0);
            this.loadHistory();
        }
        addItem(item) {
            // We don't want to reset nor update the creation date of favorites
            if (this.history().get(item.id)?.isFavorite) {
                return;
            }
            this.updateHistory((map) => {
                map.set(item.id, {
                    id: item.id,
                    labelHtml: cleanUpHtml(item.labelHtml),
                    subLabelHtml: item.subLabelHtml ? cleanUpHtml(item.subLabelHtml) : undefined,
                    url: item.url,
                    isFavorite: false,
                    createdAt: Date.now(),
                });
                // `items` still hasn't been updated so we should use `>=`.
                if (this.items().recent.length >= exports.MAX_RECENT_HISTORY_SIZE) {
                    const { id } = this.items().recent.at(-1);
                    map.delete(id);
                }
            });
        }
        removeItem(item) {
            this.updateHistory((map) => {
                map.delete(item.id);
            });
        }
        makeFavorite(item) {
            this.updateHistory((map) => {
                const updated = map.get(item.id);
                if (updated) {
                    map.set(item.id, {
                        ...updated,
                        isFavorite: true,
                        createdAt: Date.now(),
                    });
                }
            });
        }
        loadHistory() {
            let parsedData;
            try {
                const historyData = this.localStorage?.getItem(exports.SEARCH_HISTORY_LS_KEY);
                parsedData = JSON.parse(historyData ?? '[]');
            }
            catch {
                parsedData = [];
            }
            const history = new Map();
            for (const item of parsedData) {
                history.set(item.id, item);
            }
            this.history.set(history);
        }
        updateHistory(updateFn) {
            const history = new Map(this.history());
            updateFn(history);
            this.history.set(history);
            try {
                this.localStorage?.setItem(exports.SEARCH_HISTORY_LS_KEY, JSON.stringify(this.allItems()));
            }
            catch { }
        }
    };
    __setFunctionName(_classThis, "SearchHistory");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        SearchHistory = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return SearchHistory = _classThis;
})();
exports.SearchHistory = SearchHistory;
