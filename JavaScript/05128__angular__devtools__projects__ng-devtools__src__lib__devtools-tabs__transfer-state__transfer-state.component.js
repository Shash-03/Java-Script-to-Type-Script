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
exports.TransferStateComponent = exports.COPY_FEEDBACK_TIMEOUT = exports.LINE_CLAMP_LIMIT = void 0;
const core_1 = require("@angular/core");
const clipboard_1 = require("@angular/cdk/clipboard");
const icon_1 = require("@angular/material/icon");
const tooltip_1 = require("@angular/material/tooltip");
const table_1 = require("@angular/material/table");
const button_component_1 = require("../../shared/button/button.component");
const protocol_1 = require("../../../../../protocol");
const formatting_1 = require("../../shared/utils/formatting");
const snack_bar_1 = require("@angular/material/snack-bar");
exports.LINE_CLAMP_LIMIT = 5;
exports.COPY_FEEDBACK_TIMEOUT = 2000;
let TransferStateComponent = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'ng-transfer-state',
            imports: [
                icon_1.MatIcon,
                tooltip_1.MatTooltip,
                table_1.MatTable,
                table_1.MatHeaderCell,
                table_1.MatCell,
                table_1.MatHeaderRow,
                table_1.MatRow,
                table_1.MatColumnDef,
                table_1.MatHeaderCellDef,
                table_1.MatCellDef,
                table_1.MatHeaderRowDef,
                table_1.MatRowDef,
                button_component_1.ButtonComponent,
                snack_bar_1.MatSnackBarModule,
            ],
            templateUrl: './transfer-state.component.html',
            styleUrls: ['./transfer-state.component.scss'],
            changeDetection: core_1.ChangeDetectionStrategy.OnPush,
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var TransferStateComponent = _classThis = class {
        constructor() {
            this.messageBus = (0, core_1.inject)(protocol_1.MessageBus);
            this.clipboard = (0, core_1.inject)(clipboard_1.Clipboard);
            this.snackBar = (0, core_1.inject)(snack_bar_1.MatSnackBar);
            this.transferStateData = (0, core_1.signal)(null);
            this.error = (0, core_1.signal)(null);
            this.isLoading = (0, core_1.computed)(() => !this.transferStateData() && !this.error());
            this.transferStateItems = (0, core_1.linkedSignal)(() => {
                const data = this.transferStateData();
                if (!data)
                    return [];
                return Object.entries(data).map(([key, value]) => ({
                    key,
                    value,
                    type: this.getValueType(value),
                    size: this.getValueSize(value),
                    isExpanded: false,
                    isCopied: false,
                }));
            });
            this.hasData = (0, core_1.computed)(() => this.transferStateItems().length > 0);
            this.getFormattedValue = formatting_1.getFormattedValue;
            this.totalSize = (0, core_1.computed)(() => {
                const items = this.transferStateItems();
                if (items.length === 0)
                    return '0 B';
                let totalBytes = 0;
                for (const item of items) {
                    const str = typeof item.value === 'string' ? item.value : JSON.stringify(item.value);
                    totalBytes += new Blob([str]).size;
                }
                return (0, formatting_1.formatBytes)(totalBytes);
            });
            this.displayedColumns = ['key', 'type', 'size', 'value'];
            this.loadTransferState();
        }
        getValueType(value) {
            if (value === null)
                return 'null';
            if (Array.isArray(value))
                return 'array';
            return typeof value;
        }
        getValueSize(value) {
            const str = JSON.stringify(value);
            const bytes = new Blob([str]).size;
            return (0, formatting_1.formatBytes)(bytes);
        }
        loadTransferState() {
            this.transferStateData.set(null);
            this.error.set(null);
            try {
                this.messageBus.emit('getTransferState');
                this.messageBus.on('transferStateData', (data) => {
                    this.transferStateData.set(data);
                    if (!data) {
                        this.error.set('No transfer state found. Make sure you are inspecting a page with Server-Side Rendering (SSR) enabled.');
                    }
                });
            }
            catch (err) {
                this.error.set(`Error loading transfer state: ${err}`);
            }
        }
        isValueLong(element, isExpanded = false) {
            if (isExpanded)
                return true;
            return element.scrollHeight > element.clientHeight;
        }
        toggleExpanded(item) {
            this.transferStateItems.update((items) => items.map((i) => (i.key === item.key ? { ...i, isExpanded: !i.isExpanded } : i)));
        }
        copyToClipboard(item) {
            try {
                const textToCopy = typeof item.value === 'string' ? item.value : JSON.stringify(item.value, null, 2);
                this.clipboard.copy(textToCopy);
                this.transferStateItems.update((items) => items.map((i) => (i.key === item.key ? { ...i, isCopied: true } : i)));
                setTimeout(() => {
                    this.transferStateItems.update((items) => items.map((i) => (i.key === item.key ? { ...i, isCopied: false } : i)));
                }, exports.COPY_FEEDBACK_TIMEOUT);
            }
            catch (err) {
                const message = 'Failed to copy to clipboard';
                const errorDetail = err instanceof Error ? `${err.name}: ${err.message}` : JSON.stringify(err);
                this.snackBar.open(message, 'Dismiss', { duration: 3000 });
                this.messageBus.emit('log', [{ level: 'error', message: `${message}: ${errorDetail}` }]);
            }
        }
    };
    __setFunctionName(_classThis, "TransferStateComponent");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        TransferStateComponent = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return TransferStateComponent = _classThis;
})();
exports.TransferStateComponent = TransferStateComponent;
