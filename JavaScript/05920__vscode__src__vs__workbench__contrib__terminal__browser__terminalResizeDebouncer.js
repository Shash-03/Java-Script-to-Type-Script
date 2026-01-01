"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.TerminalResizeDebouncer = void 0;
const dom_js_1 = require("../../../../base/browser/dom.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
let TerminalResizeDebouncer = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _instanceExtraInitializers = [];
    let __debounceResizeX_decorators;
    return _a = class TerminalResizeDebouncer extends _classSuper {
            constructor(_isVisible, _getXterm, _resizeBothCallback, _resizeXCallback, _resizeYCallback) {
                super();
                this._isVisible = (__runInitializers(this, _instanceExtraInitializers), _isVisible);
                this._getXterm = _getXterm;
                this._resizeBothCallback = _resizeBothCallback;
                this._resizeXCallback = _resizeXCallback;
                this._resizeYCallback = _resizeYCallback;
                this._latestX = 0;
                this._latestY = 0;
                this._resizeXJob = this._register(new lifecycle_js_1.MutableDisposable());
                this._resizeYJob = this._register(new lifecycle_js_1.MutableDisposable());
            }
            async resize(cols, rows, immediate) {
                this._latestX = cols;
                this._latestY = rows;
                // Resize immediately if requested explicitly or if the buffer is small
                if (immediate || this._getXterm().raw.buffer.normal.length < 200 /* Constants.StartDebouncingThreshold */) {
                    this._resizeXJob.clear();
                    this._resizeYJob.clear();
                    this._resizeBothCallback(cols, rows);
                    return;
                }
                // Resize in an idle callback if the terminal is not visible
                const win = (0, dom_js_1.getWindow)(this._getXterm().raw.element);
                if (win && !this._isVisible()) {
                    if (!this._resizeXJob.value) {
                        this._resizeXJob.value = (0, dom_js_1.runWhenWindowIdle)(win, async () => {
                            this._resizeXCallback(this._latestX);
                            this._resizeXJob.clear();
                        });
                    }
                    if (!this._resizeYJob.value) {
                        this._resizeYJob.value = (0, dom_js_1.runWhenWindowIdle)(win, async () => {
                            this._resizeYCallback(this._latestY);
                            this._resizeYJob.clear();
                        });
                    }
                    return;
                }
                // Update dimensions independently as vertical resize is cheap and horizontal resize is
                // expensive due to reflow.
                this._resizeYCallback(rows);
                this._latestX = cols;
                this._debounceResizeX(cols);
            }
            flush() {
                if (this._resizeXJob.value || this._resizeYJob.value) {
                    this._resizeXJob.clear();
                    this._resizeYJob.clear();
                    this._resizeBothCallback(this._latestX, this._latestY);
                }
            }
            _debounceResizeX(cols) {
                this._resizeXCallback(cols);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            __debounceResizeX_decorators = [(0, decorators_js_1.debounce)(100)];
            __esDecorate(_a, null, __debounceResizeX_decorators, { kind: "method", name: "_debounceResizeX", static: false, private: false, access: { has: obj => "_debounceResizeX" in obj, get: obj => obj._debounceResizeX }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.TerminalResizeDebouncer = TerminalResizeDebouncer;
