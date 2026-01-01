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
const core_1 = require("@angular/core");
const platform_browser_1 = require("@angular/platform-browser");
let AsyncApplication = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'async-app',
            template: `
    <div id="increment">
      <span class="val">{{ val1 }}</span>
      <button class="action" (click)="increment()">Increment</button>
    </div>
    <div id="delayedIncrement">
      <span class="val">{{ val2 }}</span>
      <button class="action" (click)="delayedIncrement()">Delayed Increment</button>
      <button class="cancel" *ngIf="timeoutId != null" (click)="cancelDelayedIncrement()">
        Cancel
      </button>
    </div>
    <div id="multiDelayedIncrements">
      <span class="val">{{ val3 }}</span>
      <button class="action" (click)="multiDelayedIncrements(10)">10 Delayed Increments</button>
      <button
        class="cancel"
        *ngIf="multiTimeoutId != null"
        (click)="cancelMultiDelayedIncrements()"
      >
        Cancel
      </button>
    </div>
    <div id="periodicIncrement">
      <span class="val">{{ val4 }}</span>
      <button class="action" (click)="periodicIncrement()">Periodic Increment</button>
      <button class="cancel" *ngIf="intervalId != null" (click)="cancelPeriodicIncrement()">
        Cancel
      </button>
    </div>
  `,
            standalone: false,
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var AsyncApplication = _classThis = class {
        constructor() {
            this.val1 = 0;
            this.val2 = 0;
            this.val3 = 0;
            this.val4 = 0;
            this.timeoutId = null;
            this.multiTimeoutId = null;
            this.intervalId = null;
        }
        increment() {
            this.val1++;
        }
        delayedIncrement() {
            this.cancelDelayedIncrement();
            this.timeoutId = setTimeout(() => {
                this.val2++;
                this.timeoutId = null;
            }, 2000);
        }
        multiDelayedIncrements(i) {
            this.cancelMultiDelayedIncrements();
            const self = this;
            function helper(_i) {
                if (_i <= 0) {
                    self.multiTimeoutId = null;
                    return;
                }
                self.multiTimeoutId = setTimeout(() => {
                    self.val3++;
                    helper(_i - 1);
                }, 500);
            }
            helper(i);
        }
        periodicIncrement() {
            this.cancelPeriodicIncrement();
            this.intervalId = setInterval(() => this.val4++, 2000);
        }
        cancelDelayedIncrement() {
            if (this.timeoutId != null) {
                clearTimeout(this.timeoutId);
                this.timeoutId = null;
            }
        }
        cancelMultiDelayedIncrements() {
            if (this.multiTimeoutId != null) {
                clearTimeout(this.multiTimeoutId);
                this.multiTimeoutId = null;
            }
        }
        cancelPeriodicIncrement() {
            if (this.intervalId != null) {
                clearInterval(this.intervalId);
                this.intervalId = null;
            }
        }
    };
    __setFunctionName(_classThis, "AsyncApplication");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AsyncApplication = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AsyncApplication = _classThis;
})();
let ExampleModule = (() => {
    let _classDecorators = [(0, core_1.NgModule)({
            declarations: [AsyncApplication],
            bootstrap: [AsyncApplication],
            imports: [platform_browser_1.BrowserModule],
            providers: [(0, core_1.provideZoneChangeDetection)()],
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ExampleModule = _classThis = class {
    };
    __setFunctionName(_classThis, "ExampleModule");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ExampleModule = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ExampleModule = _classThis;
})();
(0, platform_browser_1.platformBrowser)().bootstrapModule(ExampleModule);
