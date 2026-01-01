"use strict";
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
exports.App = void 0;
const combobox_1 = require("@angular/aria/combobox");
const listbox_1 = require("@angular/aria/listbox");
const core_1 = require("@angular/core");
const overlay_1 = require("@angular/cdk/overlay");
let App = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'app-root',
            templateUrl: './app.html',
            styleUrl: './app.css',
            imports: [
                combobox_1.Combobox,
                combobox_1.ComboboxInput,
                combobox_1.ComboboxPopup,
                combobox_1.ComboboxPopupContainer,
                listbox_1.Listbox,
                listbox_1.Option,
                overlay_1.OverlayModule,
            ],
            changeDetection: core_1.ChangeDetectionStrategy.OnPush,
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var App = _classThis = class {
        constructor() {
            /** The combobox listbox popup. */
            this.listbox = (0, core_1.viewChild)(listbox_1.Listbox);
            /** The options available in the listbox. */
            this.options = (0, core_1.viewChildren)(listbox_1.Option);
            /** A reference to the ng aria combobox. */
            this.combobox = (0, core_1.viewChild)(combobox_1.Combobox);
            /** The string that is displayed in the combobox. */
            this.displayValue = (0, core_1.computed)(() => {
                const values = this.listbox()?.values() || [];
                if (values.length === 0) {
                    return 'Select 2 labels';
                }
                if (values.length === 1) {
                    return values[0];
                }
                return `${values[0]} & ${values[1]}`;
            });
            /** The labels that are available for selection. */
            this.labels = [
                { value: 'Important', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Important')) },
                { value: 'Starred', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Starred')) },
                { value: 'Work', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Work')) },
                { value: 'Personal', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Personal')) },
                { value: 'To Do', disabled: (0, core_1.computed)(() => this.isOptionDisabled('To Do')) },
                { value: 'Later', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Later')) },
                { value: 'Read', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Read')) },
                { value: 'Travel', disabled: (0, core_1.computed)(() => this.isOptionDisabled('Travel')) },
            ];
            // Scrolls to the active item when the active option changes.
            // The slight delay here is to ensure animations are done before scrolling.
            (0, core_1.afterRenderEffect)(() => {
                const option = this.options().find((opt) => opt.active());
                setTimeout(() => option?.element.scrollIntoView({ block: 'nearest' }), 50);
            });
            // Resets the listbox scroll position when the combobox is closed.
            (0, core_1.afterRenderEffect)(() => {
                if (!this.combobox()?.expanded()) {
                    setTimeout(() => this.listbox()?.element.scrollTo(0, 0), 150);
                }
            });
        }
        isOptionDisabled(value) {
            const values = this.listbox()?.values();
            if (!values || values.length < 2) {
                return false;
            }
            return !values.includes(value);
        }
    };
    __setFunctionName(_classThis, "App");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        App = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return App = _classThis;
})();
exports.App = App;
