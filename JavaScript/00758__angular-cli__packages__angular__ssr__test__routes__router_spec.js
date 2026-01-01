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
// The compiler is needed as tests are in JIT.
/* eslint-disable import/no-unassigned-import */
require("@angular/compiler");
/* eslint-enable import/no-unassigned-import */
const core_1 = require("@angular/core");
const manifest_1 = require("../../src/manifest");
const route_config_1 = require("../../src/routes/route-config");
const router_1 = require("../../src/routes/router");
const testing_utils_1 = require("../testing-utils");
describe('ServerRouter', () => {
    let router;
    let manifest;
    beforeAll(() => {
        let DummyComponent = (() => {
            let _classDecorators = [(0, core_1.Component)({
                    selector: 'app-dummy',
                    template: `dummy works`,
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var DummyComponent = _classThis = class {
            };
            __setFunctionName(_classThis, "DummyComponent");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                DummyComponent = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return DummyComponent = _classThis;
        })();
        (0, testing_utils_1.setAngularAppTestingManifest)([
            { path: 'home', component: DummyComponent },
            { path: 'redirect', redirectTo: 'home' },
            { path: 'encoding url', component: DummyComponent },
            { path: 'user/:id', component: DummyComponent },
        ], [
            { path: 'redirect', renderMode: route_config_1.RenderMode.Server, status: 301 },
            { path: '**', renderMode: route_config_1.RenderMode.Server },
        ]);
        manifest = (0, manifest_1.getAngularAppManifest)();
    });
    describe('from', () => {
        it('should build the route tree', async () => {
            router = await router_1.ServerRouter.from(manifest, new URL('http://localhost'));
            // Check that routes are correctly built
            expect(router.match(new URL('http://localhost/home'))).toEqual({
                route: '/home',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(router.match(new URL('http://localhost/redirect'))).toEqual({
                redirectTo: '/home',
                route: '/redirect',
                renderMode: route_config_1.RenderMode.Server,
                status: 301,
            });
            expect(router.match(new URL('http://localhost/user/123'))).toEqual({
                route: '/user/*',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should return the existing promise if a build from is already in progress', () => {
            const promise1 = router_1.ServerRouter.from(manifest, new URL('http://localhost'));
            const promise2 = router_1.ServerRouter.from(manifest, new URL('http://localhost'));
            expect(promise1).toBe(promise2); // Ensure both promises are the same
        });
    });
    describe('match', () => {
        beforeAll(async () => {
            router = await router_1.ServerRouter.from(manifest, new URL('http://localhost'));
        });
        it('should match a URL to the route tree metadata', () => {
            const homeMetadata = router.match(new URL('http://localhost/home'));
            const redirectMetadata = router.match(new URL('http://localhost/redirect'));
            const userMetadata = router.match(new URL('http://localhost/user/123'));
            expect(homeMetadata).toEqual({
                route: '/home',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(redirectMetadata).toEqual({
                redirectTo: '/home',
                route: '/redirect',
                status: 301,
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(userMetadata).toEqual({
                route: '/user/*',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should correctly match URLs ending with /index.html', () => {
            const homeMetadata = router.match(new URL('http://localhost/home/index.html'));
            const userMetadata = router.match(new URL('http://localhost/user/123/index.html'));
            const redirectMetadata = router.match(new URL('http://localhost/redirect/index.html'));
            expect(homeMetadata).toEqual({
                route: '/home',
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(redirectMetadata).toEqual({
                redirectTo: '/home',
                route: '/redirect',
                status: 301,
                renderMode: route_config_1.RenderMode.Server,
            });
            expect(userMetadata).toEqual({
                route: '/user/*',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
        it('should handle encoded URLs', () => {
            const encodedUserMetadata = router.match(new URL('http://localhost/encoding%20url'));
            expect(encodedUserMetadata).toEqual({
                route: '/encoding url',
                renderMode: route_config_1.RenderMode.Server,
            });
        });
    });
});
