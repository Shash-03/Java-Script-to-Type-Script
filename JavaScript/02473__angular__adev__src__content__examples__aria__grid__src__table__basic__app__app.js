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
const core_1 = require("@angular/core");
const forms_1 = require("@angular/forms");
const grid_1 = require("@angular/aria/grid");
let App = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'app-root',
            templateUrl: 'app.html',
            styleUrl: 'app.css',
            imports: [grid_1.Grid, grid_1.GridRow, grid_1.GridCell, grid_1.GridCellWidget, forms_1.FormsModule],
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var App = _classThis = class {
        constructor() {
            this._headerCheckbox = (0, core_1.viewChild)('headerCheckbox');
            this.allSelected = (0, core_1.computed)(() => this.data().every((t) => t.selected()));
            this.partiallySelected = (0, core_1.computed)(() => !this.allSelected() && this.data().some((t) => t.selected()));
            this.data = (0, core_1.signal)([
                {
                    selected: (0, core_1.signal)(false),
                    taskId: 101,
                    summary: 'Create Grid Aria Pattern',
                    priority: 'High',
                    assignee: 'Cyber Cat',
                },
                {
                    selected: (0, core_1.signal)(false),
                    taskId: 102,
                    summary: 'Build a Pill List example',
                    priority: 'Medium',
                    assignee: 'Caffeinated Owl',
                },
                {
                    selected: (0, core_1.signal)(false),
                    taskId: 103,
                    summary: 'Build a Calendar example',
                    priority: 'Medium',
                    assignee: 'Copybara',
                },
                {
                    selected: (0, core_1.signal)(false),
                    taskId: 104,
                    summary: 'Build a Data Table example',
                    priority: 'Low',
                    assignee: 'Rubber Duck',
                },
                {
                    selected: (0, core_1.signal)(false),
                    taskId: 105,
                    summary: 'Explore Grid possibilities',
                    priority: 'High',
                    assignee: '[Your Name Here]',
                },
            ]);
            this.sortAscending = true;
            this.tempInput = '';
            (0, core_1.afterRenderEffect)(() => {
                this._headerCheckbox().nativeElement.indeterminate = this.partiallySelected();
            });
        }
        startEdit(event, task, inputEl) {
            this.tempInput = task.assignee;
            inputEl.focus();
            if (!(event instanceof KeyboardEvent))
                return;
            // Start editing with an alphanumeric character.
            if (event.key.length === 1) {
                this.tempInput = event.key;
            }
        }
        onClickEdit(widget, task, inputEl) {
            if (widget.isActivated())
                return;
            widget.activate();
            setTimeout(() => this.startEdit(undefined, task, inputEl));
        }
        completeEdit(event, task) {
            if (!(event instanceof KeyboardEvent)) {
                return;
            }
            if (event.key === 'Enter') {
                task.assignee = this.tempInput;
            }
        }
        updateSelection(event) {
            const checked = event.target.checked;
            this.data().forEach((t) => t.selected.set(checked));
        }
        sortTaskById() {
            this.sortAscending = !this.sortAscending;
            if (this.sortAscending) {
                this.data.update((tasks) => tasks.sort((a, b) => a.taskId - b.taskId));
            }
            else {
                this.data.update((tasks) => tasks.sort((a, b) => b.taskId - a.taskId));
            }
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
