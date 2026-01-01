"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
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
Object.defineProperty(exports, "__esModule", { value: true });
const event_js_1 = require("../../../../base/common/event.js");
const host_js_1 = require("../browser/host.js");
const native_js_1 = require("../../../../platform/native/common/native.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const label_js_1 = require("../../../../platform/label/common/label.js");
const window_js_1 = require("../../../../platform/window/common/window.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const nativeHostService_js_1 = require("../../../../platform/native/common/nativeHostService.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const window_js_2 = require("../../../../base/browser/window.js");
class WorkbenchNativeHostService extends nativeHostService_js_1.NativeHostService {
    constructor(environmentService, mainProcessService) {
        super(environmentService.window.id, mainProcessService);
    }
}
let WorkbenchHostService = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _instanceExtraInitializers = [];
    let _get_onDidChangeActiveWindow_decorators;
    return _a = class WorkbenchHostService extends _classSuper {
            constructor(nativeHostService, labelService, environmentService) {
                super();
                this.nativeHostService = (__runInitializers(this, _instanceExtraInitializers), nativeHostService);
                this.labelService = labelService;
                this.environmentService = environmentService;
                //#endregion
                //#region Native Handle
                this._nativeWindowHandleCache = new Map();
                this.onDidChangeFocus = event_js_1.Event.latch(event_js_1.Event.any(event_js_1.Event.map(event_js_1.Event.filter(this.nativeHostService.onDidFocusMainOrAuxiliaryWindow, id => (0, dom_js_1.hasWindow)(id), this._store), () => this.hasFocus, this._store), event_js_1.Event.map(event_js_1.Event.filter(this.nativeHostService.onDidBlurMainOrAuxiliaryWindow, id => (0, dom_js_1.hasWindow)(id), this._store), () => this.hasFocus, this._store), event_js_1.Event.map(this.onDidChangeActiveWindow, () => this.hasFocus, this._store)), undefined, this._store);
                this.onDidChangeFullScreen = event_js_1.Event.filter(this.nativeHostService.onDidChangeWindowFullScreen, e => (0, dom_js_1.hasWindow)(e.windowId), this._store);
            }
            get hasFocus() {
                return (0, dom_js_1.getActiveDocument)().hasFocus();
            }
            async hadLastFocus() {
                const activeWindowId = await this.nativeHostService.getActiveWindowId();
                if (typeof activeWindowId === 'undefined') {
                    return false;
                }
                return activeWindowId === this.nativeHostService.windowId;
            }
            //#endregion
            //#region Window
            get onDidChangeActiveWindow() {
                const emitter = this._register(new event_js_1.Emitter());
                // Emit via native focus tracking
                this._register(event_js_1.Event.filter(this.nativeHostService.onDidFocusMainOrAuxiliaryWindow, id => (0, dom_js_1.hasWindow)(id), this._store)(id => emitter.fire(id)));
                this._register((0, dom_js_1.onDidRegisterWindow)(({ window, disposables }) => {
                    // Emit via interval: immediately when opening an auxiliary window,
                    // it is possible that document focus has not yet changed, so we
                    // poll for a while to ensure we catch the event.
                    disposables.add((0, dom_js_1.disposableWindowInterval)(window, () => {
                        const hasFocus = window.document.hasFocus();
                        if (hasFocus) {
                            emitter.fire(window.vscodeWindowId);
                        }
                        return hasFocus;
                    }, 100, 20));
                }));
                return event_js_1.Event.latch(emitter.event, undefined, this._store);
            }
            openWindow(arg1, arg2) {
                if (Array.isArray(arg1)) {
                    return this.doOpenWindow(arg1, arg2);
                }
                return this.doOpenEmptyWindow(arg1);
            }
            doOpenWindow(toOpen, options) {
                const remoteAuthority = this.environmentService.remoteAuthority;
                if (remoteAuthority) {
                    toOpen.forEach(openable => openable.label = openable.label || this.getRecentLabel(openable));
                    if (options?.remoteAuthority === undefined) {
                        // set the remoteAuthority of the window the request came from.
                        // It will be used when the input is neither file nor vscode-remote.
                        options = options ? { ...options, remoteAuthority } : { remoteAuthority };
                    }
                }
                return this.nativeHostService.openWindow(toOpen, options);
            }
            getRecentLabel(openable) {
                if ((0, window_js_1.isFolderToOpen)(openable)) {
                    return this.labelService.getWorkspaceLabel(openable.folderUri, { verbose: label_js_1.Verbosity.LONG });
                }
                if ((0, window_js_1.isWorkspaceToOpen)(openable)) {
                    return this.labelService.getWorkspaceLabel({ id: '', configPath: openable.workspaceUri }, { verbose: label_js_1.Verbosity.LONG });
                }
                return this.labelService.getUriLabel(openable.fileUri, { appendWorkspaceSuffix: true });
            }
            doOpenEmptyWindow(options) {
                const remoteAuthority = this.environmentService.remoteAuthority;
                if (!!remoteAuthority && options?.remoteAuthority === undefined) {
                    // set the remoteAuthority of the window the request came from
                    options = options ? { ...options, remoteAuthority } : { remoteAuthority };
                }
                return this.nativeHostService.openWindow(options);
            }
            toggleFullScreen(targetWindow) {
                return this.nativeHostService.toggleFullScreen({ targetWindowId: (0, window_js_2.isAuxiliaryWindow)(targetWindow) ? targetWindow.vscodeWindowId : undefined });
            }
            async moveTop(targetWindow) {
                if ((0, dom_js_1.getWindowsCount)() <= 1) {
                    return; // does not apply when only one window is opened
                }
                return this.nativeHostService.moveWindowTop((0, window_js_2.isAuxiliaryWindow)(targetWindow) ? { targetWindowId: targetWindow.vscodeWindowId } : undefined);
            }
            getCursorScreenPoint() {
                return this.nativeHostService.getCursorScreenPoint();
            }
            getWindows(options) {
                if (options.includeAuxiliaryWindows === false) {
                    return this.nativeHostService.getWindows({ includeAuxiliaryWindows: false });
                }
                return this.nativeHostService.getWindows({ includeAuxiliaryWindows: true });
            }
            //#endregion
            //#region Lifecycle
            focus(targetWindow, options) {
                return this.nativeHostService.focusWindow({
                    mode: options?.mode,
                    targetWindowId: (0, dom_js_1.getWindowId)(targetWindow)
                });
            }
            restart() {
                return this.nativeHostService.relaunch();
            }
            reload(options) {
                return this.nativeHostService.reload(options);
            }
            close() {
                return this.nativeHostService.closeWindow();
            }
            async withExpectedShutdown(expectedShutdownTask) {
                return await expectedShutdownTask();
            }
            //#endregion
            //#region Screenshots
            getScreenshot(rect) {
                return this.nativeHostService.getScreenshot(rect);
            }
            async getNativeWindowHandle(windowId) {
                if (!this._nativeWindowHandleCache.has(windowId)) {
                    this._nativeWindowHandleCache.set(windowId, this.nativeHostService.getNativeWindowHandle(windowId));
                }
                return this._nativeWindowHandleCache.get(windowId);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_onDidChangeActiveWindow_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_onDidChangeActiveWindow_decorators, { kind: "getter", name: "onDidChangeActiveWindow", static: false, private: false, access: { has: obj => "onDidChangeActiveWindow" in obj, get: obj => obj.onDidChangeActiveWindow }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
(0, extensions_js_1.registerSingleton)(host_js_1.IHostService, WorkbenchHostService, extensions_js_1.InstantiationType.Delayed);
(0, extensions_js_1.registerSingleton)(native_js_1.INativeHostService, WorkbenchNativeHostService, extensions_js_1.InstantiationType.Delayed);
