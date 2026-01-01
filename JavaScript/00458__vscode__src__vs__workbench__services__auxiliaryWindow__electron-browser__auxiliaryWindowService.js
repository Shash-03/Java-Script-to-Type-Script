"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeAuxiliaryWindowService = exports.NativeAuxiliaryWindow = void 0;
const nls_js_1 = require("../../../../nls.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const auxiliaryWindowService_js_1 = require("../browser/auxiliaryWindowService.js");
const performance_js_1 = require("../../../../base/common/performance.js");
const lifecycle_js_1 = require("../../lifecycle/common/lifecycle.js");
const window_js_1 = require("../../../../platform/window/electron-browser/window.js");
const browser_js_1 = require("../../../../base/browser/browser.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const assert_js_1 = require("../../../../base/common/assert.js");
class NativeAuxiliaryWindow extends auxiliaryWindowService_js_1.AuxiliaryWindow {
    constructor(window, container, stylesHaveLoaded, configurationService, nativeHostService, instantiationService, hostService, environmentService, dialogService, contextMenuService, layoutService) {
        super(window, container, stylesHaveLoaded, configurationService, hostService, environmentService, contextMenuService, layoutService);
        this.nativeHostService = nativeHostService;
        this.instantiationService = instantiationService;
        this.dialogService = dialogService;
        this.skipUnloadConfirmation = false;
        this.maximized = false;
        this.alwaysOnTop = false;
        if (!platform_js_1.isMacintosh) {
            // For now, limit this to platforms that have clear maximised
            // transitions (Windows, Linux) via window buttons.
            this.handleMaximizedState();
        }
        this.handleFullScreenState();
        this.handleAlwaysOnTopState();
    }
    handleMaximizedState() {
        (async () => {
            this.maximized = await this.nativeHostService.isMaximized({ targetWindowId: this.window.vscodeWindowId });
        })();
        this._register(this.nativeHostService.onDidMaximizeWindow(windowId => {
            if (windowId === this.window.vscodeWindowId) {
                this.maximized = true;
            }
        }));
        this._register(this.nativeHostService.onDidUnmaximizeWindow(windowId => {
            if (windowId === this.window.vscodeWindowId) {
                this.maximized = false;
            }
        }));
    }
    handleAlwaysOnTopState() {
        (async () => {
            this.alwaysOnTop = await this.nativeHostService.isWindowAlwaysOnTop({ targetWindowId: this.window.vscodeWindowId });
        })();
        this._register(this.nativeHostService.onDidChangeWindowAlwaysOnTop(({ windowId, alwaysOnTop }) => {
            if (windowId === this.window.vscodeWindowId) {
                this.alwaysOnTop = alwaysOnTop;
            }
        }));
    }
    async handleFullScreenState() {
        const fullscreen = await this.nativeHostService.isFullScreen({ targetWindowId: this.window.vscodeWindowId });
        if (fullscreen) {
            (0, browser_js_1.setFullscreen)(true, this.window);
        }
    }
    async handleVetoBeforeClose(e, veto) {
        this.preventUnload(e);
        await this.dialogService.error(veto, (0, nls_js_1.localize)('backupErrorDetails', "Try saving or reverting the editors with unsaved changes first and then try again."));
    }
    async confirmBeforeClose(e) {
        if (this.skipUnloadConfirmation) {
            return;
        }
        this.preventUnload(e);
        const confirmed = await this.instantiationService.invokeFunction(accessor => NativeAuxiliaryWindow.confirmOnShutdown(accessor, lifecycle_js_1.ShutdownReason.CLOSE));
        if (confirmed) {
            this.skipUnloadConfirmation = true;
            this.nativeHostService.closeWindow({ targetWindowId: this.window.vscodeWindowId });
        }
    }
    preventUnload(e) {
        e.preventDefault();
        e.returnValue = true;
    }
    createState() {
        const state = super.createState();
        const fullscreen = (0, browser_js_1.isFullscreen)(this.window);
        return {
            ...state,
            bounds: state.bounds,
            mode: this.maximized ? auxiliaryWindowService_js_1.AuxiliaryWindowMode.Maximized : fullscreen ? auxiliaryWindowService_js_1.AuxiliaryWindowMode.Fullscreen : auxiliaryWindowService_js_1.AuxiliaryWindowMode.Normal,
            alwaysOnTop: this.alwaysOnTop
        };
    }
}
exports.NativeAuxiliaryWindow = NativeAuxiliaryWindow;
class NativeAuxiliaryWindowService extends auxiliaryWindowService_js_1.BrowserAuxiliaryWindowService {
    constructor(layoutService, configurationService, nativeHostService, dialogService, instantiationService, telemetryService, hostService, environmentService, contextMenuService) {
        super(layoutService, dialogService, configurationService, telemetryService, hostService, environmentService, contextMenuService);
        this.nativeHostService = nativeHostService;
        this.instantiationService = instantiationService;
    }
    async resolveWindowId(auxiliaryWindow) {
        (0, performance_js_1.mark)('code/auxiliaryWindow/willResolveWindowId');
        const windowId = await auxiliaryWindow.vscode.ipcRenderer.invoke('vscode:registerAuxiliaryWindow', this.nativeHostService.windowId);
        (0, performance_js_1.mark)('code/auxiliaryWindow/didResolveWindowId');
        (0, assert_js_1.assert)(typeof windowId === 'number');
        return windowId;
    }
    createContainer(auxiliaryWindow, disposables, options) {
        // Zoom level (either explicitly provided or inherited from main window)
        let windowZoomLevel;
        if (typeof options?.zoomLevel === 'number') {
            windowZoomLevel = options.zoomLevel;
        }
        else {
            windowZoomLevel = (0, browser_js_1.getZoomLevel)((0, dom_js_1.getActiveWindow)());
        }
        (0, window_js_1.applyZoom)(windowZoomLevel, auxiliaryWindow);
        return super.createContainer(auxiliaryWindow, disposables);
    }
    createAuxiliaryWindow(targetWindow, container, stylesHaveLoaded) {
        return new NativeAuxiliaryWindow(targetWindow, container, stylesHaveLoaded, this.configurationService, this.nativeHostService, this.instantiationService, this.hostService, this.environmentService, this.dialogService, this.contextMenuService, this.layoutService);
    }
}
exports.NativeAuxiliaryWindowService = NativeAuxiliaryWindowService;
(0, extensions_js_1.registerSingleton)(auxiliaryWindowService_js_1.IAuxiliaryWindowService, NativeAuxiliaryWindowService, extensions_js_1.InstantiationType.Delayed);
