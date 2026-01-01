"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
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
exports.MainThreadStatusBar = void 0;
const extHost_protocol_js_1 = require("../common/extHost.protocol.js");
const extHostCustomers_js_1 = require("../../services/extensions/common/extHostCustomers.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const statusBarExtensionPoint_js_1 = require("./statusBarExtensionPoint.js");
const statusbar_js_1 = require("../../services/statusbar/browser/statusbar.js");
let MainThreadStatusBar = (() => {
    let _classDecorators = [(0, extHostCustomers_js_1.extHostNamedCustomer)(extHost_protocol_js_1.MainContext.MainThreadStatusBar)];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _classSuper = lifecycle_js_1.Disposable;
    var MainThreadStatusBar = _classThis = class extends _classSuper {
        constructor(extHostContext, statusbarService) {
            super();
            this.statusbarService = statusbarService;
            this._entryDisposables = this._register(new lifecycle_js_1.DisposableMap());
            this._proxy = extHostContext.getProxy(extHost_protocol_js_1.ExtHostContext.ExtHostStatusBar);
            // once, at startup read existing items and send them over
            const entries = [];
            for (const [entryId, item] of statusbarService.getEntries()) {
                entries.push(asDto(entryId, item));
            }
            this._proxy.$acceptStaticEntries(entries);
            this._register(statusbarService.onDidChange(e => {
                if (e.added) {
                    this._proxy.$acceptStaticEntries([asDto(e.added[0], e.added[1])]);
                }
            }));
            function asDto(entryId, item) {
                return {
                    entryId,
                    name: item.entry.name,
                    text: item.entry.text,
                    tooltip: item.entry.tooltip,
                    command: typeof item.entry.command === 'string' ? item.entry.command : typeof item.entry.command === 'object' ? item.entry.command.id : undefined,
                    priority: item.priority,
                    alignLeft: item.alignment === statusbar_js_1.StatusbarAlignment.LEFT,
                    accessibilityInformation: item.entry.ariaLabel ? { label: item.entry.ariaLabel, role: item.entry.role } : undefined
                };
            }
        }
        $setEntry(entryId, id, extensionId, name, text, tooltip, hasTooltipProvider, command, color, backgroundColor, alignLeft, priority, accessibilityInformation) {
            const tooltipOrTooltipProvider = hasTooltipProvider
                ? {
                    markdown: (cancellation) => {
                        return this._proxy.$provideTooltip(entryId, cancellation);
                    },
                    markdownNotSupportedFallback: undefined
                }
                : tooltip;
            const kind = this.statusbarService.setOrUpdateEntry(entryId, id, extensionId, name, text, tooltipOrTooltipProvider, command, color, backgroundColor, alignLeft, priority, accessibilityInformation);
            if (kind === statusBarExtensionPoint_js_1.StatusBarUpdateKind.DidDefine) {
                const disposable = (0, lifecycle_js_1.toDisposable)(() => this.statusbarService.unsetEntry(entryId));
                this._entryDisposables.set(entryId, disposable);
            }
        }
        $disposeEntry(entryId) {
            this._entryDisposables.deleteAndDispose(entryId);
        }
    };
    __setFunctionName(_classThis, "MainThreadStatusBar");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        MainThreadStatusBar = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return MainThreadStatusBar = _classThis;
})();
exports.MainThreadStatusBar = MainThreadStatusBar;
