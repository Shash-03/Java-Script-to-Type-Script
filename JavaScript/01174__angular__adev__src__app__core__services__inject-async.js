"use strict";
/*!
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
exports.injectAsync = injectAsync;
exports.mockAsyncProvider = mockAsyncProvider;
const core_1 = require("@angular/core");
/**
 * inject a service asynchronously
 *
 * @param: injector. If the injector is a NodeInjector the loaded module will be destroyed alonside its injector
 */
async function injectAsync(injector, providerLoader) {
    const injectImpl = injector.get(InjectAsyncImpl);
    return injectImpl.get(injector, providerLoader);
}
let InjectAsyncImpl = (() => {
    let _classDecorators = [(0, core_1.Injectable)({ providedIn: 'root' })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var InjectAsyncImpl = _classThis = class {
        constructor() {
            this.overrides = new WeakMap(); // no need to cleanup
        }
        override(type, mock) {
            this.overrides.set(type, mock);
        }
        async get(injector, providerLoader) {
            const type = await providerLoader();
            // Check if we have overrides, O(1), low overhead
            if (this.overrides.has(type)) {
                const override = this.overrides.get(type);
                return new override();
            }
            if (!(injector instanceof core_1.EnvironmentInjector)) {
                // this is the DestroyRef of the component
                const destroyRef = injector.get(core_1.DestroyRef);
                // This is the parent injector of the injector we're creating
                const environmentInjector = injector.get(core_1.EnvironmentInjector);
                // Creating an environment injector to destroy it afterwards
                const newInjector = (0, core_1.createEnvironmentInjector)([type], environmentInjector);
                // Destroy the injector to trigger DestroyRef.onDestroy on our service
                destroyRef.onDestroy(() => {
                    newInjector.destroy();
                });
                // We want to create the new instance of our service with our new injector
                injector = newInjector;
            }
            return injector.get(type);
        }
    };
    __setFunctionName(_classThis, "InjectAsyncImpl");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        InjectAsyncImpl = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return InjectAsyncImpl = _classThis;
})();
/**
 * Helper function to mock the lazy loaded module in `injectAsync`
 *
 * @usage
 * TestBed.configureTestingModule({
 *     providers: [
 *     mockAsyncProvider(SandboxService, fakeSandboxService)
 *   ]
 * });
 */
function mockAsyncProvider(type, mock) {
    return [
        {
            provide: core_1.ENVIRONMENT_INITIALIZER,
            multi: true,
            useValue: () => {
                (0, core_1.inject)(InjectAsyncImpl).override(type, mock);
            },
        },
    ];
}
