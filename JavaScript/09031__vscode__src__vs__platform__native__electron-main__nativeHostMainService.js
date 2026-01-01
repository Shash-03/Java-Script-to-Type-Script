"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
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
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeHostMainService = exports.INativeHostMainService = void 0;
const fs = __importStar(require("fs"));
const child_process_1 = require("child_process");
const electron_1 = require("electron");
const os_1 = require("os");
const util_1 = require("util");
const decorators_js_1 = require("../../../base/common/decorators.js");
const event_js_1 = require("../../../base/common/event.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const network_js_1 = require("../../../base/common/network.js");
const path_js_1 = require("../../../base/common/path.js");
const platform_js_1 = require("../../../base/common/platform.js");
const uri_js_1 = require("../../../base/common/uri.js");
const id_js_1 = require("../../../base/node/id.js");
const pfs_js_1 = require("../../../base/node/pfs.js");
const ports_js_1 = require("../../../base/node/ports.js");
const nls_js_1 = require("../../../nls.js");
const instantiation_js_1 = require("../../instantiation/common/instantiation.js");
const native_js_1 = require("../common/native.js");
const window_js_1 = require("../../window/electron-main/window.js");
const windows_js_1 = require("../../windows/electron-main/windows.js");
const workspace_js_1 = require("../../workspace/common/workspace.js");
const buffer_js_1 = require("../../../base/common/buffer.js");
const wsl_js_1 = require("../../remote/node/wsl.js");
const windowProfiling_js_1 = require("../../profiling/electron-main/windowProfiling.js");
const errors_js_1 = require("../../../base/common/errors.js");
const extpath_js_1 = require("../../../base/common/extpath.js");
exports.INativeHostMainService = (0, instantiation_js_1.createDecorator)('nativeHostMainService');
let NativeHostMainService = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _instanceExtraInitializers = [];
    let _get_cliPath_decorators;
    return _a = class NativeHostMainService extends _classSuper {
            constructor(windowsMainService, auxiliaryWindowsMainService, dialogMainService, lifecycleMainService, environmentMainService, logService, productService, themeMainService, workspacesManagementMainService, configurationService, requestService, proxyAuthService, instantiationService) {
                super();
                this.windowsMainService = (__runInitializers(this, _instanceExtraInitializers), windowsMainService);
                this.auxiliaryWindowsMainService = auxiliaryWindowsMainService;
                this.dialogMainService = dialogMainService;
                this.lifecycleMainService = lifecycleMainService;
                this.environmentMainService = environmentMainService;
                this.logService = logService;
                this.productService = productService;
                this.themeMainService = themeMainService;
                this.workspacesManagementMainService = workspacesManagementMainService;
                this.configurationService = configurationService;
                this.requestService = requestService;
                this.proxyAuthService = proxyAuthService;
                this.instantiationService = instantiationService;
                this._onDidChangePassword = this._register(new event_js_1.Emitter());
                this.onDidChangePassword = this._onDidChangePassword.event;
                // Events
                {
                    this.onDidOpenMainWindow = event_js_1.Event.map(this.windowsMainService.onDidOpenWindow, window => window.id);
                    this.onDidTriggerWindowSystemContextMenu = event_js_1.Event.any(event_js_1.Event.map(this.windowsMainService.onDidTriggerSystemContextMenu, ({ window, x, y }) => ({ windowId: window.id, x, y })), event_js_1.Event.map(this.auxiliaryWindowsMainService.onDidTriggerSystemContextMenu, ({ window, x, y }) => ({ windowId: window.id, x, y })));
                    this.onDidMaximizeWindow = event_js_1.Event.any(event_js_1.Event.map(this.windowsMainService.onDidMaximizeWindow, window => window.id), event_js_1.Event.map(this.auxiliaryWindowsMainService.onDidMaximizeWindow, window => window.id));
                    this.onDidUnmaximizeWindow = event_js_1.Event.any(event_js_1.Event.map(this.windowsMainService.onDidUnmaximizeWindow, window => window.id), event_js_1.Event.map(this.auxiliaryWindowsMainService.onDidUnmaximizeWindow, window => window.id));
                    this.onDidChangeWindowFullScreen = event_js_1.Event.any(event_js_1.Event.map(this.windowsMainService.onDidChangeFullScreen, e => ({ windowId: e.window.id, fullscreen: e.fullscreen })), event_js_1.Event.map(this.auxiliaryWindowsMainService.onDidChangeFullScreen, e => ({ windowId: e.window.id, fullscreen: e.fullscreen })));
                    this.onDidChangeWindowAlwaysOnTop = event_js_1.Event.any(event_js_1.Event.None, // always on top is unsupported in main windows currently
                    event_js_1.Event.map(this.auxiliaryWindowsMainService.onDidChangeAlwaysOnTop, e => ({ windowId: e.window.id, alwaysOnTop: e.alwaysOnTop })));
                    this.onDidBlurMainWindow = event_js_1.Event.filter(event_js_1.Event.fromNodeEventEmitter(electron_1.app, 'browser-window-blur', (event, window) => window.id), windowId => !!this.windowsMainService.getWindowById(windowId));
                    this.onDidFocusMainWindow = event_js_1.Event.any(event_js_1.Event.map(event_js_1.Event.filter(event_js_1.Event.map(this.windowsMainService.onDidChangeWindowsCount, () => this.windowsMainService.getLastActiveWindow()), window => !!window), window => window.id), event_js_1.Event.filter(event_js_1.Event.fromNodeEventEmitter(electron_1.app, 'browser-window-focus', (event, window) => window.id), windowId => !!this.windowsMainService.getWindowById(windowId)));
                    this.onDidBlurMainOrAuxiliaryWindow = event_js_1.Event.any(this.onDidBlurMainWindow, event_js_1.Event.map(event_js_1.Event.filter(event_js_1.Event.fromNodeEventEmitter(electron_1.app, 'browser-window-blur', (event, window) => this.auxiliaryWindowsMainService.getWindowByWebContents(window.webContents)), window => !!window), window => window.id));
                    this.onDidFocusMainOrAuxiliaryWindow = event_js_1.Event.any(this.onDidFocusMainWindow, event_js_1.Event.map(event_js_1.Event.filter(event_js_1.Event.fromNodeEventEmitter(electron_1.app, 'browser-window-focus', (event, window) => this.auxiliaryWindowsMainService.getWindowByWebContents(window.webContents)), window => !!window), window => window.id));
                    this.onDidResumeOS = event_js_1.Event.fromNodeEventEmitter(electron_1.powerMonitor, 'resume');
                    this.onDidChangeColorScheme = this.themeMainService.onDidChangeColorScheme;
                    this.onDidChangeDisplay = event_js_1.Event.debounce(event_js_1.Event.any(event_js_1.Event.filter(event_js_1.Event.fromNodeEventEmitter(electron_1.screen, 'display-metrics-changed', (event, display, changedMetrics) => changedMetrics), changedMetrics => {
                        // Electron will emit 'display-metrics-changed' events even when actually
                        // going fullscreen, because the dock hides. However, we do not want to
                        // react on this event as there is no change in display bounds.
                        return !(Array.isArray(changedMetrics) && changedMetrics.length === 1 && changedMetrics[0] === 'workArea');
                    }), event_js_1.Event.fromNodeEventEmitter(electron_1.screen, 'display-added'), event_js_1.Event.fromNodeEventEmitter(electron_1.screen, 'display-removed')), () => { }, 100);
                }
            }
            //#region Properties
            get windowId() { throw new Error('Not implemented in electron-main'); }
            async getWindows(windowId, options) {
                const mainWindows = this.windowsMainService.getWindows().map(window => ({
                    id: window.id,
                    workspace: window.openedWorkspace ?? (0, workspace_js_1.toWorkspaceIdentifier)(window.backupPath, window.isExtensionDevelopmentHost),
                    title: window.win?.getTitle() ?? '',
                    filename: window.getRepresentedFilename(),
                    dirty: window.isDocumentEdited()
                }));
                const auxiliaryWindows = [];
                if (options.includeAuxiliaryWindows) {
                    auxiliaryWindows.push(...this.auxiliaryWindowsMainService.getWindows().map(window => ({
                        id: window.id,
                        parentId: window.parentId,
                        title: window.win?.getTitle() ?? '',
                        filename: window.getRepresentedFilename()
                    })));
                }
                return [...mainWindows, ...auxiliaryWindows];
            }
            async getWindowCount(windowId) {
                return this.windowsMainService.getWindowCount();
            }
            async getActiveWindowId(windowId) {
                const activeWindow = this.windowsMainService.getFocusedWindow() || this.windowsMainService.getLastActiveWindow();
                if (activeWindow) {
                    return activeWindow.id;
                }
                return undefined;
            }
            async getActiveWindowPosition() {
                const activeWindow = this.windowsMainService.getFocusedWindow() || this.windowsMainService.getLastActiveWindow();
                if (activeWindow) {
                    return activeWindow.getBounds();
                }
                return undefined;
            }
            async getNativeWindowHandle(fallbackWindowId, windowId) {
                const window = this.windowById(windowId, fallbackWindowId);
                if (window?.win) {
                    return buffer_js_1.VSBuffer.wrap(window.win.getNativeWindowHandle());
                }
                return undefined;
            }
            openWindow(windowId, arg1, arg2) {
                if (Array.isArray(arg1)) {
                    return this.doOpenWindow(windowId, arg1, arg2);
                }
                return this.doOpenEmptyWindow(windowId, arg1);
            }
            async doOpenWindow(windowId, toOpen, options = Object.create(null)) {
                if (toOpen.length > 0) {
                    await this.windowsMainService.open({
                        context: windows_js_1.OpenContext.API,
                        contextWindowId: windowId,
                        urisToOpen: toOpen,
                        cli: this.environmentMainService.args,
                        forceNewWindow: options.forceNewWindow,
                        forceReuseWindow: options.forceReuseWindow,
                        preferNewWindow: options.preferNewWindow,
                        diffMode: options.diffMode,
                        mergeMode: options.mergeMode,
                        addMode: options.addMode,
                        removeMode: options.removeMode,
                        gotoLineMode: options.gotoLineMode,
                        noRecentEntry: options.noRecentEntry,
                        waitMarkerFileURI: options.waitMarkerFileURI,
                        remoteAuthority: options.remoteAuthority || undefined,
                        forceProfile: options.forceProfile,
                        forceTempProfile: options.forceTempProfile,
                    });
                }
            }
            async doOpenEmptyWindow(windowId, options) {
                await this.windowsMainService.openEmptyWindow({
                    context: windows_js_1.OpenContext.API,
                    contextWindowId: windowId
                }, options);
            }
            async isFullScreen(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return window?.isFullScreen ?? false;
            }
            async toggleFullScreen(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.toggleFullScreen();
            }
            async getCursorScreenPoint(windowId) {
                const point = electron_1.screen.getCursorScreenPoint();
                const display = electron_1.screen.getDisplayNearestPoint(point);
                return { point, display: display.bounds };
            }
            async isMaximized(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return window?.win?.isMaximized() ?? false;
            }
            async maximizeWindow(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.maximize();
            }
            async unmaximizeWindow(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.unmaximize();
            }
            async minimizeWindow(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.minimize();
            }
            async moveWindowTop(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.moveTop();
            }
            async isWindowAlwaysOnTop(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return window?.win?.isAlwaysOnTop() ?? false;
            }
            async toggleWindowAlwaysOnTop(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.setAlwaysOnTop(!window.win.isAlwaysOnTop());
            }
            async setWindowAlwaysOnTop(windowId, alwaysOnTop, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.setAlwaysOnTop(alwaysOnTop);
            }
            async positionWindow(windowId, position, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                if (window?.win) {
                    if (window.win.isFullScreen()) {
                        const fullscreenLeftFuture = event_js_1.Event.toPromise(event_js_1.Event.once(event_js_1.Event.fromNodeEventEmitter(window.win, 'leave-full-screen')));
                        window.win.setFullScreen(false);
                        await fullscreenLeftFuture;
                    }
                    window.win.setBounds(position);
                }
            }
            async updateWindowControls(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.updateWindowControls(options);
            }
            async updateWindowAccentColor(windowId, color, inactiveColor) {
                if (!platform_js_1.isWindows) {
                    return; // windows only
                }
                const window = this.windowById(windowId);
                if (!window) {
                    return;
                }
                let activeWindowAccentColor;
                let inactiveWindowAccentColor;
                if (color === 'default') {
                    activeWindowAccentColor = null;
                    inactiveWindowAccentColor = null;
                }
                else if (color === 'off') {
                    activeWindowAccentColor = false;
                    inactiveWindowAccentColor = false;
                }
                else {
                    activeWindowAccentColor = color;
                    inactiveWindowAccentColor = inactiveColor ?? color;
                }
                const windows = [window];
                for (const auxiliaryWindow of this.auxiliaryWindowsMainService.getWindows()) {
                    if (auxiliaryWindow.parentId === windowId) {
                        windows.push(auxiliaryWindow);
                    }
                }
                for (const window of windows) {
                    window.win?.setAccentColor(window.win.isFocused() ? activeWindowAccentColor : inactiveWindowAccentColor);
                }
            }
            async focusWindow(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.focus({ mode: options?.mode ?? native_js_1.FocusMode.Transfer });
            }
            async setMinimumSize(windowId, width, height) {
                const window = this.codeWindowById(windowId);
                if (window?.win) {
                    const [windowWidth, windowHeight] = window.win.getSize();
                    const [minWindowWidth, minWindowHeight] = window.win.getMinimumSize();
                    const [newMinWindowWidth, newMinWindowHeight] = [width ?? minWindowWidth, height ?? minWindowHeight];
                    const [newWindowWidth, newWindowHeight] = [Math.max(windowWidth, newMinWindowWidth), Math.max(windowHeight, newMinWindowHeight)];
                    if (minWindowWidth !== newMinWindowWidth || minWindowHeight !== newMinWindowHeight) {
                        window.win.setMinimumSize(newMinWindowWidth, newMinWindowHeight);
                    }
                    if (windowWidth !== newWindowWidth || windowHeight !== newWindowHeight) {
                        window.win.setSize(newWindowWidth, newWindowHeight);
                    }
                }
            }
            async saveWindowSplash(windowId, splash) {
                const window = this.codeWindowById(windowId);
                this.themeMainService.saveWindowSplash(windowId, window?.openedWorkspace, splash);
            }
            async setBackgroundThrottling(windowId, allowed) {
                const window = this.codeWindowById(windowId);
                this.logService.trace(`Setting background throttling for window ${windowId} to '${allowed}'`);
                window?.win?.webContents?.setBackgroundThrottling(allowed);
            }
            //#endregion
            //#region macOS Shell Command
            async installShellCommand(windowId) {
                const { source, target } = await this.getShellCommandLink();
                // Only install unless already existing
                try {
                    const { symbolicLink } = await pfs_js_1.SymlinkSupport.stat(source);
                    if (symbolicLink && !symbolicLink.dangling) {
                        const linkTargetRealPath = await pfs_js_1.Promises.realpath(source);
                        if (target === linkTargetRealPath) {
                            return;
                        }
                    }
                }
                catch (error) {
                    if (error.code !== 'ENOENT') {
                        throw error; // throw on any error but file not found
                    }
                }
                await this.installShellCommandWithPrivileges(windowId, source, target);
            }
            async installShellCommandWithPrivileges(windowId, source, target) {
                const { response } = await this.showMessageBox(windowId, {
                    type: 'info',
                    message: (0, nls_js_1.localize)('warnEscalation', "{0} will now prompt with 'osascript' for Administrator privileges to install the shell command.", this.productService.nameShort),
                    buttons: [
                        (0, nls_js_1.localize)({ key: 'ok', comment: ['&& denotes a mnemonic'] }, "&&OK"),
                        (0, nls_js_1.localize)('cancel', "Cancel")
                    ]
                });
                if (response === 1 /* Cancel */) {
                    throw new errors_js_1.CancellationError();
                }
                try {
                    const command = `osascript -e "do shell script \\"mkdir -p /usr/local/bin && ln -sf \'${target}\' \'${source}\'\\" with administrator privileges"`;
                    await (0, util_1.promisify)(child_process_1.exec)(command);
                }
                catch (error) {
                    throw new Error((0, nls_js_1.localize)('cantCreateBinFolder', "Unable to install the shell command '{0}'.", source));
                }
            }
            async uninstallShellCommand(windowId) {
                const { source } = await this.getShellCommandLink();
                try {
                    await fs.promises.unlink(source);
                }
                catch (error) {
                    switch (error.code) {
                        case 'EACCES': {
                            const { response } = await this.showMessageBox(windowId, {
                                type: 'info',
                                message: (0, nls_js_1.localize)('warnEscalationUninstall', "{0} will now prompt with 'osascript' for Administrator privileges to uninstall the shell command.", this.productService.nameShort),
                                buttons: [
                                    (0, nls_js_1.localize)({ key: 'ok', comment: ['&& denotes a mnemonic'] }, "&&OK"),
                                    (0, nls_js_1.localize)('cancel', "Cancel")
                                ]
                            });
                            if (response === 1 /* Cancel */) {
                                throw new errors_js_1.CancellationError();
                            }
                            try {
                                const command = `osascript -e "do shell script \\"rm \'${source}\'\\" with administrator privileges"`;
                                await (0, util_1.promisify)(child_process_1.exec)(command);
                            }
                            catch (error) {
                                throw new Error((0, nls_js_1.localize)('cantUninstall', "Unable to uninstall the shell command '{0}'.", source));
                            }
                            break;
                        }
                        case 'ENOENT':
                            break; // ignore file not found
                        default:
                            throw error;
                    }
                }
            }
            async getShellCommandLink() {
                const target = (0, path_js_1.resolve)(this.environmentMainService.appRoot, 'bin', 'code');
                const source = `/usr/local/bin/${this.productService.applicationName}`;
                // Ensure source exists
                const sourceExists = await pfs_js_1.Promises.exists(target);
                if (!sourceExists) {
                    throw new Error((0, nls_js_1.localize)('sourceMissing', "Unable to find shell script in '{0}'", target));
                }
                return { source, target };
            }
            //#endregion
            //#region Dialog
            async showMessageBox(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return this.dialogMainService.showMessageBox(options, window?.win ?? undefined);
            }
            async showSaveDialog(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return this.dialogMainService.showSaveDialog(options, window?.win ?? undefined);
            }
            async showOpenDialog(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return this.dialogMainService.showOpenDialog(options, window?.win ?? undefined);
            }
            async pickFileFolderAndOpen(windowId, options) {
                const paths = await this.dialogMainService.pickFileFolder(options);
                if (paths) {
                    await this.doOpenPicked(await Promise.all(paths.map(async (path) => (await pfs_js_1.SymlinkSupport.existsDirectory(path)) ? { folderUri: uri_js_1.URI.file(path) } : { fileUri: uri_js_1.URI.file(path) })), options, windowId);
                }
            }
            async pickFolderAndOpen(windowId, options) {
                const paths = await this.dialogMainService.pickFolder(options);
                if (paths) {
                    await this.doOpenPicked(paths.map(path => ({ folderUri: uri_js_1.URI.file(path) })), options, windowId);
                }
            }
            async pickFileAndOpen(windowId, options) {
                const paths = await this.dialogMainService.pickFile(options);
                if (paths) {
                    await this.doOpenPicked(paths.map(path => ({ fileUri: uri_js_1.URI.file(path) })), options, windowId);
                }
            }
            async pickWorkspaceAndOpen(windowId, options) {
                const paths = await this.dialogMainService.pickWorkspace(options);
                if (paths) {
                    await this.doOpenPicked(paths.map(path => ({ workspaceUri: uri_js_1.URI.file(path) })), options, windowId);
                }
            }
            async doOpenPicked(openable, options, windowId) {
                await this.windowsMainService.open({
                    context: windows_js_1.OpenContext.DIALOG,
                    contextWindowId: windowId,
                    cli: this.environmentMainService.args,
                    urisToOpen: openable,
                    forceNewWindow: options.forceNewWindow,
                    /* remoteAuthority will be determined based on openable */
                });
            }
            //#endregion
            //#region OS
            async showItemInFolder(windowId, path) {
                electron_1.shell.showItemInFolder(path);
            }
            async setRepresentedFilename(windowId, path, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.setRepresentedFilename(path);
            }
            async setDocumentEdited(windowId, edited, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.setDocumentEdited(edited);
            }
            async openExternal(windowId, url, defaultApplication) {
                this.environmentMainService.unsetSnapExportedVariables();
                try {
                    if ((0, network_js_1.matchesSomeScheme)(url, network_js_1.Schemas.http, network_js_1.Schemas.https)) {
                        this.openExternalBrowser(windowId, url, defaultApplication);
                    }
                    else {
                        this.doOpenShellExternal(windowId, url);
                    }
                }
                finally {
                    this.environmentMainService.restoreSnapExportedVariables();
                }
                return true;
            }
            async openExternalBrowser(windowId, url, defaultApplication) {
                const configuredBrowser = defaultApplication ?? this.configurationService.getValue('workbench.externalBrowser');
                if (!configuredBrowser) {
                    return this.doOpenShellExternal(windowId, url);
                }
                if (configuredBrowser.includes(path_js_1.posix.sep) || configuredBrowser.includes(path_js_1.win32.sep)) {
                    const browserPathExists = await pfs_js_1.Promises.exists(configuredBrowser);
                    if (!browserPathExists) {
                        this.logService.error(`Configured external browser path does not exist: ${configuredBrowser}`);
                        return this.doOpenShellExternal(windowId, url);
                    }
                }
                try {
                    const { default: open, apps } = await Promise.resolve().then(() => __importStar(require('open')));
                    const res = await open(url, {
                        app: {
                            // Use `open.apps` helper to allow cross-platform browser
                            // aliases to be looked up properly. Fallback to the
                            // configured value if not found.
                            name: Object.hasOwn(apps, configuredBrowser) ? apps[configuredBrowser] : configuredBrowser
                        }
                    });
                    if (!platform_js_1.isWindows) {
                        // On Linux/macOS, listen to stderr and treat that as failure
                        // for opening the browser to fallback to the default.
                        // On Windows, unfortunately PowerShell seems to always write
                        // to stderr so we cannot use it there
                        // (see also https://github.com/microsoft/vscode/issues/230636)
                        res.stderr?.once('data', (data) => {
                            this.logService.error(`Error openening external URL '${url}' using browser '${configuredBrowser}': ${data.toString()}`);
                            return this.doOpenShellExternal(windowId, url);
                        });
                    }
                }
                catch (error) {
                    this.logService.error(`Unable to open external URL '${url}' using browser '${configuredBrowser}' due to ${error}.`);
                    return this.doOpenShellExternal(windowId, url);
                }
            }
            async doOpenShellExternal(windowId, url) {
                try {
                    await electron_1.shell.openExternal(url);
                }
                catch (error) {
                    let isLink;
                    let message;
                    if ((0, network_js_1.matchesSomeScheme)(url, network_js_1.Schemas.http, network_js_1.Schemas.https)) {
                        isLink = true;
                        message = (0, nls_js_1.localize)('openExternalErrorLinkMessage', "An error occurred opening a link in your default browser.");
                    }
                    else {
                        isLink = false;
                        message = (0, nls_js_1.localize)('openExternalProgramErrorMessage', "An error occurred opening an external program.");
                    }
                    const { response } = await this.dialogMainService.showMessageBox({
                        type: 'error',
                        message,
                        detail: error.message,
                        buttons: isLink ? [
                            (0, nls_js_1.localize)({ key: 'copyLink', comment: ['&& denotes a mnemonic'] }, "&&Copy Link"),
                            (0, nls_js_1.localize)('cancel', "Cancel")
                        ] : [
                            (0, nls_js_1.localize)({ key: 'ok', comment: ['&& denotes a mnemonic'] }, "&&OK")
                        ]
                    }, this.windowById(windowId)?.win ?? undefined);
                    if (response === 1 /* Cancel */) {
                        return;
                    }
                    this.writeClipboardText(windowId, url);
                }
            }
            moveItemToTrash(windowId, fullPath) {
                return electron_1.shell.trashItem(fullPath);
            }
            async isAdmin() {
                let isAdmin;
                if (platform_js_1.isWindows) {
                    isAdmin = (await Promise.resolve().then(() => __importStar(require('native-is-elevated')))).default();
                }
                else {
                    isAdmin = process.getuid?.() === 0;
                }
                return isAdmin;
            }
            async writeElevated(windowId, source, target, options) {
                const sudoPrompt = await Promise.resolve().then(() => __importStar(require('@vscode/sudo-prompt')));
                const argsFile = (0, extpath_js_1.randomPath)(this.environmentMainService.userDataPath, 'code-elevated');
                await pfs_js_1.Promises.writeFile(argsFile, JSON.stringify({ source: source.fsPath, target: target.fsPath }));
                try {
                    await new Promise((resolve, reject) => {
                        const sudoCommand = [`"${this.cliPath}"`];
                        if (options?.unlock) {
                            sudoCommand.push('--file-chmod');
                        }
                        sudoCommand.push('--file-write', `"${argsFile}"`);
                        const promptOptions = {
                            name: this.productService.nameLong.replace('-', ''),
                            icns: (platform_js_1.isMacintosh && this.environmentMainService.isBuilt) ? (0, path_js_1.join)((0, path_js_1.dirname)(this.environmentMainService.appRoot), `${this.productService.nameShort}.icns`) : undefined
                        };
                        this.logService.trace(`[sudo-prompt] running command: ${sudoCommand.join(' ')}`);
                        sudoPrompt.exec(sudoCommand.join(' '), promptOptions, (error, stdout, stderr) => {
                            if (stdout) {
                                this.logService.trace(`[sudo-prompt] received stdout: ${stdout}`);
                            }
                            if (stderr) {
                                this.logService.error(`[sudo-prompt] received stderr: ${stderr}`);
                            }
                            if (error) {
                                reject(error);
                            }
                            else {
                                resolve(undefined);
                            }
                        });
                    });
                }
                finally {
                    await fs.promises.unlink(argsFile);
                }
            }
            async isRunningUnderARM64Translation() {
                if (platform_js_1.isLinux || platform_js_1.isWindows) {
                    return false;
                }
                return electron_1.app.runningUnderARM64Translation;
            }
            get cliPath() {
                // Windows
                if (platform_js_1.isWindows) {
                    if (this.environmentMainService.isBuilt) {
                        return (0, path_js_1.join)((0, path_js_1.dirname)(process.execPath), 'bin', `${this.productService.applicationName}.cmd`);
                    }
                    return (0, path_js_1.join)(this.environmentMainService.appRoot, 'scripts', 'code-cli.bat');
                }
                // Linux
                if (platform_js_1.isLinux) {
                    if (this.environmentMainService.isBuilt) {
                        return (0, path_js_1.join)((0, path_js_1.dirname)(process.execPath), 'bin', `${this.productService.applicationName}`);
                    }
                    return (0, path_js_1.join)(this.environmentMainService.appRoot, 'scripts', 'code-cli.sh');
                }
                // macOS
                if (this.environmentMainService.isBuilt) {
                    return (0, path_js_1.join)(this.environmentMainService.appRoot, 'bin', 'code');
                }
                return (0, path_js_1.join)(this.environmentMainService.appRoot, 'scripts', 'code-cli.sh');
            }
            async getOSStatistics() {
                return {
                    totalmem: (0, os_1.totalmem)(),
                    freemem: (0, os_1.freemem)(),
                    loadavg: (0, os_1.loadavg)()
                };
            }
            async getOSProperties() {
                return {
                    arch: (0, os_1.arch)(),
                    platform: (0, os_1.platform)(),
                    release: (0, os_1.release)(),
                    type: (0, os_1.type)(),
                    cpus: (0, os_1.cpus)()
                };
            }
            async getOSVirtualMachineHint() {
                return id_js_1.virtualMachineHint.value();
            }
            async getOSColorScheme() {
                return this.themeMainService.getColorScheme();
            }
            // WSL
            async hasWSLFeatureInstalled() {
                return platform_js_1.isWindows && (0, wsl_js_1.hasWSLFeatureInstalled)();
            }
            //#endregion
            //#region Screenshots
            async getScreenshot(windowId, rect, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                const captured = await window?.win?.webContents.capturePage(rect);
                const buf = captured?.toJPEG(95);
                return buf && buffer_js_1.VSBuffer.wrap(buf);
            }
            //#endregion
            //#region Process
            async getProcessId(windowId) {
                const window = this.windowById(undefined, windowId);
                return window?.win?.webContents.getOSProcessId();
            }
            async killProcess(windowId, pid, code) {
                process.kill(pid, code);
            }
            //#endregion
            //#region Clipboard
            async readClipboardText(windowId, type) {
                this.logService.trace(`readClipboardText in window ${windowId} with type:`, type);
                const clipboardText = electron_1.clipboard.readText(type);
                this.logService.trace(`clipboardText.length :`, clipboardText.length);
                return clipboardText;
            }
            async triggerPaste(windowId, options) {
                this.logService.trace(`Triggering paste in window ${windowId} with options:`, options);
                const window = this.windowById(options?.targetWindowId, windowId);
                return window?.win?.webContents.paste() ?? Promise.resolve();
            }
            async readImage() {
                return electron_1.clipboard.readImage().toPNG();
            }
            async writeClipboardText(windowId, text, type) {
                return electron_1.clipboard.writeText(text, type);
            }
            async readClipboardFindText(windowId) {
                return electron_1.clipboard.readFindText();
            }
            async writeClipboardFindText(windowId, text) {
                return electron_1.clipboard.writeFindText(text);
            }
            async writeClipboardBuffer(windowId, format, buffer, type) {
                return electron_1.clipboard.writeBuffer(format, Buffer.from(buffer.buffer), type);
            }
            async readClipboardBuffer(windowId, format) {
                return buffer_js_1.VSBuffer.wrap(electron_1.clipboard.readBuffer(format));
            }
            async hasClipboard(windowId, format, type) {
                return electron_1.clipboard.has(format, type);
            }
            //#endregion
            //#region macOS Touchbar
            async newWindowTab() {
                await this.windowsMainService.open({
                    context: windows_js_1.OpenContext.API,
                    cli: this.environmentMainService.args,
                    forceNewTabbedWindow: true,
                    forceEmpty: true,
                    remoteAuthority: this.environmentMainService.args.remote || undefined
                });
            }
            async showPreviousWindowTab() {
                electron_1.Menu.sendActionToFirstResponder('selectPreviousTab:');
            }
            async showNextWindowTab() {
                electron_1.Menu.sendActionToFirstResponder('selectNextTab:');
            }
            async moveWindowTabToNewWindow() {
                electron_1.Menu.sendActionToFirstResponder('moveTabToNewWindow:');
            }
            async mergeAllWindowTabs() {
                electron_1.Menu.sendActionToFirstResponder('mergeAllWindows:');
            }
            async toggleWindowTabsBar() {
                electron_1.Menu.sendActionToFirstResponder('toggleTabBar:');
            }
            async updateTouchBar(windowId, items) {
                const window = this.codeWindowById(windowId);
                window?.updateTouchBar(items);
            }
            //#endregion
            //#region Lifecycle
            async notifyReady(windowId) {
                const window = this.codeWindowById(windowId);
                window?.setReady();
            }
            async relaunch(windowId, options) {
                return this.lifecycleMainService.relaunch(options);
            }
            async reload(windowId, options) {
                const window = this.codeWindowById(windowId);
                if (window) {
                    // Special case: support `transient` workspaces by preventing
                    // the reload and rather go back to an empty window. Transient
                    // workspaces should never restore, even when the user wants
                    // to reload.
                    // For: https://github.com/microsoft/vscode/issues/119695
                    if ((0, workspace_js_1.isWorkspaceIdentifier)(window.openedWorkspace)) {
                        const configPath = window.openedWorkspace.configPath;
                        if (configPath.scheme === network_js_1.Schemas.file) {
                            const workspace = await this.workspacesManagementMainService.resolveLocalWorkspace(configPath);
                            if (workspace?.transient) {
                                return this.openWindow(window.id, { forceReuseWindow: true });
                            }
                        }
                    }
                    // Proceed normally to reload the window
                    return this.lifecycleMainService.reload(window, options?.disableExtensions !== undefined ? { _: [], 'disable-extensions': options.disableExtensions } : undefined);
                }
            }
            async closeWindow(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                return window?.win?.close();
            }
            async quit(windowId) {
                // If the user selected to exit from an extension development host window, do not quit, but just
                // close the window unless this is the last window that is opened.
                const window = this.windowsMainService.getLastActiveWindow();
                if (window?.isExtensionDevelopmentHost && this.windowsMainService.getWindowCount() > 1 && window.win) {
                    window.win.close();
                }
                // Otherwise: normal quit
                else {
                    this.lifecycleMainService.quit();
                }
            }
            async exit(windowId, code) {
                await this.lifecycleMainService.kill(code);
            }
            //#endregion
            //#region Connectivity
            async resolveProxy(windowId, url) {
                const window = this.codeWindowById(windowId);
                const session = window?.win?.webContents?.session;
                return session?.resolveProxy(url);
            }
            async lookupAuthorization(_windowId, authInfo) {
                return this.proxyAuthService.lookupAuthorization(authInfo);
            }
            async lookupKerberosAuthorization(_windowId, url) {
                return this.requestService.lookupKerberosAuthorization(url);
            }
            async loadCertificates(_windowId) {
                return this.requestService.loadCertificates();
            }
            isPortFree(windowId, port) {
                return (0, ports_js_1.isPortFree)(port, 1000);
            }
            findFreePort(windowId, startPort, giveUpAfter, timeout, stride = 1) {
                return (0, ports_js_1.findFreePort)(startPort, giveUpAfter, timeout, stride);
            }
            async openDevTools(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.webContents.openDevTools(options?.mode ? { mode: options.mode, activate: options.activate } : undefined);
            }
            async toggleDevTools(windowId, options) {
                const window = this.windowById(options?.targetWindowId, windowId);
                window?.win?.webContents.toggleDevTools();
            }
            async openDevToolsWindow(windowId, url) {
                const parentWindow = this.codeWindowById(windowId);
                if (!parentWindow) {
                    return;
                }
                this.openChildWindow(parentWindow.win, url);
            }
            openChildWindow(parentWindow, url, overrideWindowOptions = {}) {
                const options = this.instantiationService.invokeFunction(windows_js_1.defaultBrowserWindowOptions, (0, window_js_1.defaultWindowState)(), { forceNativeTitlebar: true });
                const windowOptions = {
                    ...options,
                    parent: parentWindow ?? undefined,
                    ...overrideWindowOptions
                };
                const window = new electron_1.BrowserWindow(windowOptions);
                window.setMenuBarVisibility(false);
                window.loadURL(url);
                window.once('ready-to-show', () => window.show());
                return window;
            }
            async openGPUInfoWindow(windowId) {
                const parentWindow = this.codeWindowById(windowId);
                if (!parentWindow) {
                    return;
                }
                if (typeof this.gpuInfoWindowId !== 'number') {
                    const gpuInfoWindow = this.openChildWindow(parentWindow.win, 'chrome://gpu');
                    gpuInfoWindow.once('close', () => this.gpuInfoWindowId = undefined);
                    this.gpuInfoWindowId = gpuInfoWindow.id;
                }
                if (typeof this.gpuInfoWindowId === 'number') {
                    const window = electron_1.BrowserWindow.fromId(this.gpuInfoWindowId);
                    if (window?.isMinimized()) {
                        window?.restore();
                    }
                    window?.focus();
                }
            }
            async openContentTracingWindow() {
                if (typeof this.contentTracingWindowId !== 'number') {
                    // Disable ready-to-show event with paintWhenInitiallyHidden to
                    // customize content tracing window below.
                    const contentTracingWindow = this.openChildWindow(null, 'chrome://tracing', {
                        paintWhenInitiallyHidden: false,
                        webPreferences: {
                            backgroundThrottling: false
                        }
                    });
                    contentTracingWindow.webContents.once('did-finish-load', async () => {
                        // Mock window.prompt to support save action from the tracing UI
                        // since Electron by default doesn't provide the api.
                        // See requestFilename_ implementation under
                        // https://source.chromium.org/chromium/chromium/src/+/main:third_party/catapult/tracing/tracing/ui/extras/about_tracing/profiling_view.html;l=334-379
                        await contentTracingWindow.webContents.executeJavaScript(`
					window.prompt = () => '';
					null
				`);
                        contentTracingWindow.show();
                    });
                    contentTracingWindow.once('close', () => this.contentTracingWindowId = undefined);
                    this.contentTracingWindowId = contentTracingWindow.id;
                }
                if (typeof this.contentTracingWindowId === 'number') {
                    const window = electron_1.BrowserWindow.fromId(this.contentTracingWindowId);
                    if (window?.isMinimized()) {
                        window?.restore();
                    }
                    window?.focus();
                }
            }
            async stopTracing(windowId) {
                if (!this.environmentMainService.args.trace) {
                    return; // requires tracing to be on
                }
                const path = await electron_1.contentTracing.stopRecording(`${(0, extpath_js_1.randomPath)(this.environmentMainService.userHome.fsPath, this.productService.applicationName)}.trace.txt`);
                // Inform user to report an issue
                await this.dialogMainService.showMessageBox({
                    type: 'info',
                    message: (0, nls_js_1.localize)('trace.message', "Successfully created the trace file"),
                    detail: (0, nls_js_1.localize)('trace.detail', "Please create an issue and manually attach the following file:\n{0}", path),
                    buttons: [(0, nls_js_1.localize)({ key: 'trace.ok', comment: ['&& denotes a mnemonic'] }, "&&OK")],
                }, electron_1.BrowserWindow.getFocusedWindow() ?? undefined);
                // Show item in explorer
                this.showItemInFolder(undefined, path);
            }
            //#endregion
            // #region Performance
            async profileRenderer(windowId, session, duration) {
                const window = this.codeWindowById(windowId);
                if (!window?.win) {
                    throw new Error();
                }
                const profiler = new windowProfiling_js_1.WindowProfiler(window.win, session, this.logService);
                const result = await profiler.inspect(duration);
                return result;
            }
            // #endregion
            //#region Registry (windows)
            async windowsGetStringRegKey(windowId, hive, path, name) {
                if (!platform_js_1.isWindows) {
                    return undefined;
                }
                const Registry = await Promise.resolve().then(() => __importStar(require('@vscode/windows-registry')));
                try {
                    return Registry.GetStringRegKey(hive, path, name);
                }
                catch {
                    return undefined;
                }
            }
            //#endregion
            windowById(windowId, fallbackCodeWindowId) {
                return this.codeWindowById(windowId) ?? this.auxiliaryWindowById(windowId) ?? this.codeWindowById(fallbackCodeWindowId);
            }
            codeWindowById(windowId) {
                if (typeof windowId !== 'number') {
                    return undefined;
                }
                return this.windowsMainService.getWindowById(windowId);
            }
            auxiliaryWindowById(windowId) {
                if (typeof windowId !== 'number') {
                    return undefined;
                }
                const contents = electron_1.webContents.fromId(windowId);
                if (!contents) {
                    return undefined;
                }
                return this.auxiliaryWindowsMainService.getWindowByWebContents(contents);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_cliPath_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_cliPath_decorators, { kind: "getter", name: "cliPath", static: false, private: false, access: { has: obj => "cliPath" in obj, get: obj => obj.cliPath }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.NativeHostMainService = NativeHostMainService;
