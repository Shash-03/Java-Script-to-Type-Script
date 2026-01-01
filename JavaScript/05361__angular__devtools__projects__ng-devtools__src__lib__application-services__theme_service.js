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
exports.ThemeService = void 0;
const core_1 = require("@angular/core");
const common_1 = require("@angular/common");
const window_provider_1 = require("../application-providers/window_provider");
const settings_1 = require("./settings");
// Keep class names in sync with _theme.scss
const DARK_THEME_CLASS = 'dark-theme';
const LIGHT_THEME_CLASS = 'light-theme';
let ThemeService = (() => {
    let _classDecorators = [(0, core_1.Injectable)({ providedIn: 'root' })];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    var ThemeService = _classThis = class {
        constructor() {
            this.win = (0, core_1.inject)(window_provider_1.WINDOW);
            this.doc = (0, core_1.inject)(common_1.DOCUMENT);
            this.settings = (0, core_1.inject)(settings_1.Settings);
            this.appRef = (0, core_1.inject)(core_1.ApplicationRef);
            this.rendererFactory = (0, core_1.inject)(core_1.RendererFactory2);
            this.renderer = this.rendererFactory.createRenderer(null, null);
            this.systemTheme = (0, core_1.signal)(this.systemPrefersDarkMode ? 'dark' : 'light');
            this.currentTheme = (0, core_1.computed)(() => {
                const theme = this.settings.theme();
                if (theme === 'system') {
                    return this.systemTheme();
                }
                return theme;
            });
            (0, core_1.effect)(() => {
                const theme = this.currentTheme();
                this.updateThemeClass(theme);
            });
        }
        get systemPrefersDarkMode() {
            return this.win.matchMedia && this.win.matchMedia('(prefers-color-scheme: dark)').matches;
        }
        toggleDarkMode(isDark) {
            const theme = isDark ? 'dark' : 'light';
            this.settings.theme.set(theme);
        }
        initializeThemeWatcher() {
            this.matchMediaUnlisten?.();
            const matchMedia = this.win.matchMedia('(prefers-color-scheme: dark)');
            const matchMediaCb = () => {
                // We don't need to keep track of the preferred theme if `theme` != 'system'.
                // On the contrary, we wouldn't like to trigger `currentTheme` recalc since it's redundant.
                if (this.settings.theme() === 'system') {
                    const prefers = this.systemPrefersDarkMode ? 'dark' : 'light';
                    this.systemTheme.set(prefers);
                }
            };
            matchMedia.addEventListener('change', matchMediaCb);
            this.matchMediaUnlisten = () => matchMedia.removeEventListener('change', matchMediaCb);
            this.appRef.onDestroy(() => this.matchMediaUnlisten?.());
        }
        updateThemeClass(theme) {
            const htmlEl = this.doc.documentElement;
            this.renderer.removeClass(htmlEl, DARK_THEME_CLASS);
            this.renderer.removeClass(htmlEl, LIGHT_THEME_CLASS);
            const themeClass = theme === 'dark' ? DARK_THEME_CLASS : LIGHT_THEME_CLASS;
            this.renderer.addClass(this.doc.documentElement, themeClass);
        }
    };
    __setFunctionName(_classThis, "ThemeService");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        ThemeService = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return ThemeService = _classThis;
})();
exports.ThemeService = ThemeService;
