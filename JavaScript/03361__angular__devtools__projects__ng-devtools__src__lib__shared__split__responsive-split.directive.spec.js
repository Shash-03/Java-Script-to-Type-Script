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
const testing_1 = require("@angular/core/testing");
const platform_browser_1 = require("@angular/platform-browser");
const responsive_split_directive_1 = require("./responsive-split.directive");
const window_provider_1 = require("../../application-providers/window_provider");
const split_component_1 = require("./split.component");
const splitArea_directive_1 = require("./splitArea.directive");
let observerInstance;
function getResizeObserver() {
    if (!observerInstance) {
        throw new Error('The ResizeObserver mock is not instantiated.');
    }
    return observerInstance;
}
class ResizeObserverMockImpl {
    constructor(cb) {
        this.cb = cb;
        observerInstance = this;
    }
    trigger(width, height) {
        this.cb([{ contentBoxSize: [{ inlineSize: width, blockSize: height }] }]);
    }
    disconnect() { }
    observe() { }
    unobserve() { }
}
// Test component
let TestComponent = (() => {
    let _classDecorators = [(0, core_1.Component)({
            selector: 'ng-test-cmp',
            imports: [split_component_1.SplitComponent, splitArea_directive_1.SplitAreaDirective, responsive_split_directive_1.ResponsiveSplitDirective],
            template: `
    <as-split #host [ngResponsiveSplit]="config">
      <as-split-area>
        <p>Foo</p>
      </as-split-area>
      <as-split-area>
        <p>Bar</p>
      </as-split-area>
    </as-split>
  `,
        })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var TestComponent = _classThis = class {
        constructor() {
            this.split = core_1.viewChild.required(split_component_1.SplitComponent);
            this.host = core_1.viewChild.required('host');
            this.config = {
                defaultDirection: 'horizontal',
                aspectRatioBreakpoint: 1.5,
                breakpointDirection: 'vertical',
            };
        }
    };
    __setFunctionName(_classThis, "TestComponent");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        TestComponent = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return TestComponent = _classThis;
})();
function initTestComponent(width, height) {
    testing_1.TestBed.configureTestingModule({
        providers: [{ provide: window_provider_1.WINDOW, useValue: { ...window, ResizeObserver: ResizeObserverMockImpl } }],
    });
    const fixture = testing_1.TestBed.createComponent(TestComponent);
    fixture.detectChanges();
    const host = fixture.debugElement.query(platform_browser_1.By.css('as-split'));
    const split = host.componentInstance;
    getResizeObserver().trigger(width, height);
    // Should be equal or greater than the resize debounce.
    jasmine.clock().tick(responsive_split_directive_1.RESIZE_DEBOUNCE + 10);
    return {
        host,
        split,
    };
}
//
// Tests
//
describe('responsive-split', () => {
    beforeEach(() => {
        jasmine.clock().uninstall();
        jasmine.clock().install();
    });
    it('should use horizontal direction (ratio == 1)', () => {
        const { split } = initTestComponent(200, 200);
        expect(split.direction()).toEqual('horizontal');
    });
    it('should use horizontal direction (ratio == 1.49)', () => {
        const { split } = initTestComponent(299, 200);
        expect(split.direction()).toEqual('horizontal');
    });
    it('should use vertical direction (ratio == 1.5)', () => {
        const { split } = initTestComponent(350, 200);
        expect(split.direction()).toEqual('vertical');
    });
    it('should use vertical direction (ratio == 2)', () => {
        const { split } = initTestComponent(400, 200);
        expect(split.direction()).toEqual('vertical');
    });
});
