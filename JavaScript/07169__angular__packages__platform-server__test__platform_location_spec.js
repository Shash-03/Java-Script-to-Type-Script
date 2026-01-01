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
/**
 * @license
 * Copyright Google LLC All Rights Reserved.
 *
 * Use of this source code is governed by an MIT-style license that can be
 * found in the LICENSE file at https://angular.dev/license
 */
require("@angular/compiler");
const common_1 = require("@angular/common");
const core_1 = require("@angular/core");
const platform_server_1 = require("@angular/platform-server");
const platform_browser_1 = require("@angular/platform-browser");
(function () {
    if ((0, common_1.ɵgetDOM)().supportsDOMEvents)
        return; // NODE only
    describe('PlatformLocation', () => {
        let LocationApp = (() => {
            let _classDecorators = [(0, core_1.Component)({
                    selector: 'app',
                    template: `Works!`,
                })];
            let _classDescriptor;
            let _classExtraInitializers = [];
            let _classThis;
            var LocationApp = _classThis = class {
            };
            __setFunctionName(_classThis, "LocationApp");
            (() => {
                const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
                __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
                LocationApp = _classThis = _classDescriptor.value;
                if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
                __runInitializers(_classThis, _classExtraInitializers);
            })();
            return LocationApp = _classThis;
        })();
        beforeEach(() => {
            (0, core_1.destroyPlatform)();
        });
        afterEach(() => {
            (0, core_1.destroyPlatform)();
        });
        it('is injectable', async () => {
            const platform = (0, platform_server_1.platformServer)([
                { provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [{ provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } }],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            expect(location.pathname).toBe('/');
            platform.destroy();
        });
        it('is configurable via INITIAL_CONFIG', async () => {
            const platform = (0, platform_server_1.platformServer)([
                {
                    provide: platform_server_1.INITIAL_CONFIG,
                    useValue: {
                        document: '<app></app>',
                        url: 'http://test.com/deep/path?query#hash',
                    },
                },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [
                    {
                        provide: platform_server_1.INITIAL_CONFIG,
                        useValue: {
                            document: '<app></app>',
                            url: 'http://test.com/deep/path?query#hash',
                        },
                    },
                ],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            expect(location.pathname).toBe('/deep/path');
            expect(location.search).toBe('?query');
            expect(location.hash).toBe('#hash');
        });
        it('parses component pieces of a URL', async () => {
            const platform = (0, platform_server_1.platformServer)([
                {
                    provide: platform_server_1.INITIAL_CONFIG,
                    useValue: {
                        document: '<app></app>',
                        url: 'http://test.com:80/deep/path?query#hash',
                    },
                },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [
                    {
                        provide: platform_server_1.INITIAL_CONFIG,
                        useValue: {
                            document: '<app></app>',
                            url: 'http://test.com:80/deep/path?query#hash',
                        },
                    },
                ],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            expect(location.hostname).toBe('test.com');
            expect(location.protocol).toBe('http:');
            expect(location.port).toBe('');
            expect(location.pathname).toBe('/deep/path');
            expect(location.search).toBe('?query');
            expect(location.hash).toBe('#hash');
        });
        it('handles empty search and hash portions of the url', async () => {
            const platform = (0, platform_server_1.platformServer)([
                {
                    provide: platform_server_1.INITIAL_CONFIG,
                    useValue: {
                        document: '<app></app>',
                        url: 'http://test.com/deep/path',
                    },
                },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [
                    {
                        provide: platform_server_1.INITIAL_CONFIG,
                        useValue: {
                            document: '<app></app>',
                            url: 'http://test.com/deep/path',
                        },
                    },
                ],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            expect(location.pathname).toBe('/deep/path');
            expect(location.search).toBe('');
            expect(location.hash).toBe('');
        });
        it('pushState causes the URL to update', async () => {
            const platform = (0, platform_server_1.platformServer)([
                { provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [{ provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } }],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            location.pushState(null, 'Test', '/foo#bar');
            expect(location.pathname).toBe('/foo');
            expect(location.hash).toBe('#bar');
            platform.destroy();
        });
        it('replaceState causes the URL to update', async () => {
            const platform = (0, platform_server_1.platformServer)([
                {
                    provide: platform_server_1.INITIAL_CONFIG,
                    useValue: {
                        document: '<app></app>',
                        url: 'http://test.com/deep/path?query#hash',
                    },
                },
            ]);
            const appRef = await (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [
                    {
                        provide: platform_server_1.INITIAL_CONFIG,
                        useValue: {
                            document: '<app></app>',
                            url: 'http://test.com/deep/path?query#hash',
                        },
                    },
                ],
            }, { platformRef: platform });
            const location = appRef.injector.get(common_1.PlatformLocation);
            location.replaceState(null, 'Test', '/foo#bar');
            expect(location.pathname).toBe('/foo');
            expect(location.hash).toBe('#bar');
            expect(location.href).toBe('http://test.com/foo#bar');
            expect(location.protocol).toBe('http:');
            platform.destroy();
        });
        it('allows subscription to the hash state', (done) => {
            const platform = (0, platform_server_1.platformServer)([
                { provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } },
            ]);
            (0, platform_browser_1.bootstrapApplication)(LocationApp, {
                providers: [{ provide: platform_server_1.INITIAL_CONFIG, useValue: { document: '<app></app>' } }],
            }, { platformRef: platform }).then((appRef) => {
                const location = appRef.injector.get(common_1.PlatformLocation);
                expect(location.pathname).toBe('/');
                location.onHashChange((e) => {
                    expect(e.type).toBe('hashchange');
                    expect(e.oldUrl).toBe('/');
                    expect(e.newUrl).toBe('/foo#bar');
                    platform.destroy();
                    done();
                });
                location.pushState(null, 'Test', '/foo#bar');
            });
        });
    });
})();
