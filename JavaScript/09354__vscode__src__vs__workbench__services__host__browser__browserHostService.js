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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserHostService = void 0;
const event_js_1 = require("../../../../base/common/event.js");
const host_js_1 = require("./host.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const editorService_js_1 = require("../../editor/common/editorService.js");
const window_js_1 = require("../../../../platform/window/common/window.js");
const editor_js_1 = require("../../../common/editor.js");
const editor_js_2 = require("../../../browser/editor.js");
const label_js_1 = require("../../../../platform/label/common/label.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const extpath_js_1 = require("../../../../base/common/extpath.js");
const workspaceEditing_js_1 = require("../../workspaces/common/workspaceEditing.js");
const lifecycle_js_2 = require("../../lifecycle/common/lifecycle.js");
const workspaces_js_1 = require("../../workspaces/browser/workspaces.js");
const nls_js_1 = require("../../../../nls.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const event_js_2 = require("../../../../base/browser/event.js");
const types_js_1 = require("../../../../base/common/types.js");
const workspace_js_1 = require("../../../../platform/workspace/common/workspace.js");
const network_js_1 = require("../../../../base/common/network.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const window_js_2 = require("../../../../base/browser/window.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const htmlContent_js_1 = require("../../../../base/common/htmlContent.js");
var HostShutdownReason;
(function (HostShutdownReason) {
    /**
     * An unknown shutdown reason.
     */
    HostShutdownReason[HostShutdownReason["Unknown"] = 1] = "Unknown";
    /**
     * A shutdown that was potentially triggered by keyboard use.
     */
    HostShutdownReason[HostShutdownReason["Keyboard"] = 2] = "Keyboard";
    /**
     * An explicit shutdown via code.
     */
    HostShutdownReason[HostShutdownReason["Api"] = 3] = "Api";
})(HostShutdownReason || (HostShutdownReason = {}));
let BrowserHostService = (() => {
    var _a;
    let _classSuper = lifecycle_js_1.Disposable;
    let _instanceExtraInitializers = [];
    let _get_onDidChangeFocus_decorators;
    let _get_onDidChangeActiveWindow_decorators;
    let _get_onDidChangeFullScreen_decorators;
    return _a = class BrowserHostService extends _classSuper {
            constructor(layoutService, configurationService, fileService, labelService, environmentService, instantiationService, lifecycleService, logService, dialogService, contextService, userDataProfilesService) {
                super();
                this.layoutService = (__runInitializers(this, _instanceExtraInitializers), layoutService);
                this.configurationService = configurationService;
                this.fileService = fileService;
                this.labelService = labelService;
                this.environmentService = environmentService;
                this.instantiationService = instantiationService;
                this.lifecycleService = lifecycleService;
                this.logService = logService;
                this.dialogService = dialogService;
                this.contextService = contextService;
                this.userDataProfilesService = userDataProfilesService;
                this.shutdownReason = HostShutdownReason.Unknown;
                if (environmentService.options?.workspaceProvider) {
                    this.workspaceProvider = environmentService.options.workspaceProvider;
                }
                else {
                    this.workspaceProvider = new class {
                        constructor() {
                            this.workspace = undefined;
                            this.trusted = undefined;
                        }
                        async open() { return true; }
                    };
                }
                this.registerListeners();
            }
            registerListeners() {
                // Veto shutdown depending on `window.confirmBeforeClose` setting
                this._register(this.lifecycleService.onBeforeShutdown(e => this.onBeforeShutdown(e)));
                // Track modifier keys to detect keybinding usage
                this._register(dom_js_1.ModifierKeyEmitter.getInstance().event(() => this.updateShutdownReasonFromEvent()));
            }
            onBeforeShutdown(e) {
                switch (this.shutdownReason) {
                    // Unknown / Keyboard shows veto depending on setting
                    case HostShutdownReason.Unknown:
                    case HostShutdownReason.Keyboard: {
                        const confirmBeforeClose = this.configurationService.getValue('window.confirmBeforeClose');
                        if (confirmBeforeClose === 'always' || (confirmBeforeClose === 'keyboardOnly' && this.shutdownReason === HostShutdownReason.Keyboard)) {
                            e.veto(true, 'veto.confirmBeforeClose');
                        }
                        break;
                    }
                    // Api never shows veto
                    case HostShutdownReason.Api:
                        break;
                }
                // Unset for next shutdown
                this.shutdownReason = HostShutdownReason.Unknown;
            }
            updateShutdownReasonFromEvent() {
                if (this.shutdownReason === HostShutdownReason.Api) {
                    return; // do not overwrite any explicitly set shutdown reason
                }
                if (dom_js_1.ModifierKeyEmitter.getInstance().isModifierPressed) {
                    this.shutdownReason = HostShutdownReason.Keyboard;
                }
                else {
                    this.shutdownReason = HostShutdownReason.Unknown;
                }
            }
            //#region Focus
            get onDidChangeFocus() {
                const emitter = this._register(new event_js_1.Emitter());
                this._register(event_js_1.Event.runAndSubscribe(dom_js_1.onDidRegisterWindow, ({ window, disposables }) => {
                    const focusTracker = disposables.add((0, dom_js_1.trackFocus)(window));
                    const visibilityTracker = disposables.add(new event_js_2.DomEmitter(window.document, 'visibilitychange'));
                    event_js_1.Event.any(event_js_1.Event.map(focusTracker.onDidFocus, () => this.hasFocus, disposables), event_js_1.Event.map(focusTracker.onDidBlur, () => this.hasFocus, disposables), event_js_1.Event.map(visibilityTracker.event, () => this.hasFocus, disposables), event_js_1.Event.map(this.onDidChangeActiveWindow, () => this.hasFocus, disposables))(focus => emitter.fire(focus), undefined, disposables);
                }, { window: window_js_2.mainWindow, disposables: this._store }));
                return event_js_1.Event.latch(emitter.event, undefined, this._store);
            }
            get hasFocus() {
                return (0, dom_js_1.getActiveDocument)().hasFocus();
            }
            async hadLastFocus() {
                return true;
            }
            async focus(targetWindow) {
                targetWindow.focus();
            }
            //#endregion
            //#region Window
            get onDidChangeActiveWindow() {
                const emitter = this._register(new event_js_1.Emitter());
                this._register(event_js_1.Event.runAndSubscribe(dom_js_1.onDidRegisterWindow, ({ window, disposables }) => {
                    const windowId = (0, dom_js_1.getWindowId)(window);
                    // Emit via focus tracking
                    const focusTracker = disposables.add((0, dom_js_1.trackFocus)(window));
                    disposables.add(focusTracker.onDidFocus(() => emitter.fire(windowId)));
                    // Emit via interval: immediately when opening an auxiliary window,
                    // it is possible that document focus has not yet changed, so we
                    // poll for a while to ensure we catch the event.
                    if ((0, window_js_2.isAuxiliaryWindow)(window)) {
                        disposables.add((0, dom_js_1.disposableWindowInterval)(window, () => {
                            const hasFocus = window.document.hasFocus();
                            if (hasFocus) {
                                emitter.fire(windowId);
                            }
                            return hasFocus;
                        }, 100, 20));
                    }
                }, { window: window_js_2.mainWindow, disposables: this._store }));
                return event_js_1.Event.latch(emitter.event, undefined, this._store);
            }
            get onDidChangeFullScreen() {
                const emitter = this._register(new event_js_1.Emitter());
                this._register(event_js_1.Event.runAndSubscribe(dom_js_1.onDidRegisterWindow, ({ window, disposables }) => {
                    const windowId = (0, dom_js_1.getWindowId)(window);
                    const viewport = platform_js_1.isIOS && window.visualViewport ? window.visualViewport /** Visual viewport */ : window /** Layout viewport */;
                    // Fullscreen (Browser)
                    for (const event of [dom_js_1.EventType.FULLSCREEN_CHANGE, dom_js_1.EventType.WK_FULLSCREEN_CHANGE]) {
                        disposables.add((0, dom_js_1.addDisposableListener)(window.document, event, () => emitter.fire({ windowId, fullscreen: !!(0, dom_js_1.detectFullscreen)(window) })));
                    }
                    // Fullscreen (Native)
                    disposables.add((0, dom_js_1.addDisposableThrottledListener)(viewport, dom_js_1.EventType.RESIZE, () => emitter.fire({ windowId, fullscreen: !!(0, dom_js_1.detectFullscreen)(window) }), undefined, platform_js_1.isMacintosh ? 2000 /* adjust for macOS animation */ : 800 /* can be throttled */));
                }, { window: window_js_2.mainWindow, disposables: this._store }));
                return emitter.event;
            }
            openWindow(arg1, arg2) {
                if (Array.isArray(arg1)) {
                    return this.doOpenWindow(arg1, arg2);
                }
                return this.doOpenEmptyWindow(arg1);
            }
            async doOpenWindow(toOpen, options) {
                const payload = this.preservePayload(false /* not an empty window */, options);
                const fileOpenables = [];
                const foldersToAdd = [];
                const foldersToRemove = [];
                for (const openable of toOpen) {
                    openable.label = openable.label || this.getRecentLabel(openable);
                    // Folder
                    if ((0, window_js_1.isFolderToOpen)(openable)) {
                        if (options?.addMode) {
                            foldersToAdd.push({ uri: openable.folderUri });
                        }
                        else if (options?.removeMode) {
                            foldersToRemove.push(openable.folderUri);
                        }
                        else {
                            this.doOpen({ folderUri: openable.folderUri }, { reuse: this.shouldReuse(options, false /* no file */), payload });
                        }
                    }
                    // Workspace
                    else if ((0, window_js_1.isWorkspaceToOpen)(openable)) {
                        this.doOpen({ workspaceUri: openable.workspaceUri }, { reuse: this.shouldReuse(options, false /* no file */), payload });
                    }
                    // File (handled later in bulk)
                    else if ((0, window_js_1.isFileToOpen)(openable)) {
                        fileOpenables.push(openable);
                    }
                }
                // Handle Folders to add or remove
                if (foldersToAdd.length > 0 || foldersToRemove.length > 0) {
                    this.withServices(async (accessor) => {
                        const workspaceEditingService = accessor.get(workspaceEditing_js_1.IWorkspaceEditingService);
                        if (foldersToAdd.length > 0) {
                            await workspaceEditingService.addFolders(foldersToAdd);
                        }
                        if (foldersToRemove.length > 0) {
                            await workspaceEditingService.removeFolders(foldersToRemove);
                        }
                    });
                }
                // Handle Files
                if (fileOpenables.length > 0) {
                    this.withServices(async (accessor) => {
                        const editorService = accessor.get(editorService_js_1.IEditorService);
                        // Support mergeMode
                        if (options?.mergeMode && fileOpenables.length === 4) {
                            const editors = (0, arrays_js_1.coalesce)(await (0, editor_js_1.pathsToEditors)(fileOpenables, this.fileService, this.logService));
                            if (editors.length !== 4 || !(0, editor_js_1.isResourceEditorInput)(editors[0]) || !(0, editor_js_1.isResourceEditorInput)(editors[1]) || !(0, editor_js_1.isResourceEditorInput)(editors[2]) || !(0, editor_js_1.isResourceEditorInput)(editors[3])) {
                                return; // invalid resources
                            }
                            // Same Window: open via editor service in current window
                            if (this.shouldReuse(options, true /* file */)) {
                                editorService.openEditor({
                                    input1: { resource: editors[0].resource },
                                    input2: { resource: editors[1].resource },
                                    base: { resource: editors[2].resource },
                                    result: { resource: editors[3].resource },
                                    options: { pinned: true }
                                });
                            }
                            // New Window: open into empty window
                            else {
                                const environment = new Map();
                                environment.set('mergeFile1', editors[0].resource.toString());
                                environment.set('mergeFile2', editors[1].resource.toString());
                                environment.set('mergeFileBase', editors[2].resource.toString());
                                environment.set('mergeFileResult', editors[3].resource.toString());
                                this.doOpen(undefined, { payload: Array.from(environment.entries()) });
                            }
                        }
                        // Support diffMode
                        else if (options?.diffMode && fileOpenables.length === 2) {
                            const editors = (0, arrays_js_1.coalesce)(await (0, editor_js_1.pathsToEditors)(fileOpenables, this.fileService, this.logService));
                            if (editors.length !== 2 || !(0, editor_js_1.isResourceEditorInput)(editors[0]) || !(0, editor_js_1.isResourceEditorInput)(editors[1])) {
                                return; // invalid resources
                            }
                            // Same Window: open via editor service in current window
                            if (this.shouldReuse(options, true /* file */)) {
                                editorService.openEditor({
                                    original: { resource: editors[0].resource },
                                    modified: { resource: editors[1].resource },
                                    options: { pinned: true }
                                });
                            }
                            // New Window: open into empty window
                            else {
                                const environment = new Map();
                                environment.set('diffFileSecondary', editors[0].resource.toString());
                                environment.set('diffFilePrimary', editors[1].resource.toString());
                                this.doOpen(undefined, { payload: Array.from(environment.entries()) });
                            }
                        }
                        // Just open normally
                        else {
                            for (const openable of fileOpenables) {
                                // Same Window: open via editor service in current window
                                if (this.shouldReuse(options, true /* file */)) {
                                    let openables = [];
                                    // Support: --goto parameter to open on line/col
                                    if (options?.gotoLineMode) {
                                        const pathColumnAware = (0, extpath_js_1.parseLineAndColumnAware)(openable.fileUri.path);
                                        openables = [{
                                                fileUri: openable.fileUri.with({ path: pathColumnAware.path }),
                                                options: {
                                                    selection: !(0, types_js_1.isUndefined)(pathColumnAware.line) ? { startLineNumber: pathColumnAware.line, startColumn: pathColumnAware.column || 1 } : undefined
                                                }
                                            }];
                                    }
                                    else {
                                        openables = [openable];
                                    }
                                    editorService.openEditors((0, arrays_js_1.coalesce)(await (0, editor_js_1.pathsToEditors)(openables, this.fileService, this.logService)), undefined, { validateTrust: true });
                                }
                                // New Window: open into empty window
                                else {
                                    const environment = new Map();
                                    environment.set('openFile', openable.fileUri.toString());
                                    if (options?.gotoLineMode) {
                                        environment.set('gotoLineMode', 'true');
                                    }
                                    this.doOpen(undefined, { payload: Array.from(environment.entries()) });
                                }
                            }
                        }
                        // Support wait mode
                        const waitMarkerFileURI = options?.waitMarkerFileURI;
                        if (waitMarkerFileURI) {
                            (async () => {
                                // Wait for the resources to be closed in the text editor...
                                const filesToWaitFor = [];
                                if (options.mergeMode) {
                                    filesToWaitFor.push(fileOpenables[3].fileUri /* [3] is the resulting merge file */);
                                }
                                else {
                                    filesToWaitFor.push(...fileOpenables.map(fileOpenable => fileOpenable.fileUri));
                                }
                                await this.instantiationService.invokeFunction(accessor => (0, editor_js_2.whenEditorClosed)(accessor, filesToWaitFor));
                                // ...before deleting the wait marker file
                                await this.fileService.del(waitMarkerFileURI);
                            })();
                        }
                    });
                }
            }
            withServices(fn) {
                // Host service is used in a lot of contexts and some services
                // need to be resolved dynamically to avoid cyclic dependencies
                // (https://github.com/microsoft/vscode/issues/108522)
                this.instantiationService.invokeFunction(accessor => fn(accessor));
            }
            preservePayload(isEmptyWindow, options) {
                // Selectively copy payload: for now only extension debugging properties are considered
                const newPayload = [];
                if (!isEmptyWindow && this.environmentService.extensionDevelopmentLocationURI) {
                    newPayload.push(['extensionDevelopmentPath', this.environmentService.extensionDevelopmentLocationURI.toString()]);
                    if (this.environmentService.debugExtensionHost.debugId) {
                        newPayload.push(['debugId', this.environmentService.debugExtensionHost.debugId]);
                    }
                    if (this.environmentService.debugExtensionHost.port) {
                        newPayload.push(['inspect-brk-extensions', String(this.environmentService.debugExtensionHost.port)]);
                    }
                }
                const newWindowProfile = options?.forceProfile
                    ? this.userDataProfilesService.profiles.find(profile => profile.name === options?.forceProfile)
                    : undefined;
                if (newWindowProfile && !newWindowProfile.isDefault) {
                    newPayload.push(['profile', newWindowProfile.name]);
                }
                return newPayload.length ? newPayload : undefined;
            }
            getRecentLabel(openable) {
                if ((0, window_js_1.isFolderToOpen)(openable)) {
                    return this.labelService.getWorkspaceLabel(openable.folderUri, { verbose: label_js_1.Verbosity.LONG });
                }
                if ((0, window_js_1.isWorkspaceToOpen)(openable)) {
                    return this.labelService.getWorkspaceLabel((0, workspaces_js_1.getWorkspaceIdentifier)(openable.workspaceUri), { verbose: label_js_1.Verbosity.LONG });
                }
                return this.labelService.getUriLabel(openable.fileUri, { appendWorkspaceSuffix: true });
            }
            shouldReuse(options = Object.create(null), isFile) {
                if (options.waitMarkerFileURI) {
                    return true; // always handle --wait in same window
                }
                const windowConfig = this.configurationService.getValue('window');
                const openInNewWindowConfig = isFile ? (windowConfig?.openFilesInNewWindow || 'off' /* default */) : (windowConfig?.openFoldersInNewWindow || 'default' /* default */);
                let openInNewWindow = (options.preferNewWindow || !!options.forceNewWindow) && !options.forceReuseWindow;
                if (!options.forceNewWindow && !options.forceReuseWindow && (openInNewWindowConfig === 'on' || openInNewWindowConfig === 'off')) {
                    openInNewWindow = (openInNewWindowConfig === 'on');
                }
                return !openInNewWindow;
            }
            async doOpenEmptyWindow(options) {
                return this.doOpen(undefined, {
                    reuse: options?.forceReuseWindow,
                    payload: this.preservePayload(true /* empty window */, options)
                });
            }
            async doOpen(workspace, options) {
                // When we are in a temporary workspace and are asked to open a local folder
                // we swap that folder into the workspace to avoid a window reload. Access
                // to local resources is only possible without a window reload because it
                // needs user activation.
                if (workspace && (0, window_js_1.isFolderToOpen)(workspace) && workspace.folderUri.scheme === network_js_1.Schemas.file && (0, workspace_js_1.isTemporaryWorkspace)(this.contextService.getWorkspace())) {
                    this.withServices(async (accessor) => {
                        const workspaceEditingService = accessor.get(workspaceEditing_js_1.IWorkspaceEditingService);
                        await workspaceEditingService.updateFolders(0, this.contextService.getWorkspace().folders.length, [{ uri: workspace.folderUri }]);
                    });
                    return;
                }
                // We know that `workspaceProvider.open` will trigger a shutdown
                // with `options.reuse` so we handle this expected shutdown
                if (options?.reuse) {
                    await this.handleExpectedShutdown(lifecycle_js_2.ShutdownReason.LOAD);
                }
                const opened = await this.workspaceProvider.open(workspace, options);
                if (!opened) {
                    await this.dialogService.prompt({
                        type: severity_js_1.default.Warning,
                        message: workspace ?
                            (0, nls_js_1.localize)('unableToOpenExternalWorkspace', "The browser blocked opening a new tab or window for '{0}'. Press 'Retry' to try again.", this.getRecentLabel(workspace)) :
                            (0, nls_js_1.localize)('unableToOpenExternal', "The browser blocked opening a new tab or window. Press 'Retry' to try again."),
                        custom: {
                            markdownDetails: [{ markdown: new htmlContent_js_1.MarkdownString((0, nls_js_1.localize)('unableToOpenWindowDetail', "Please allow pop-ups for this website in your [browser settings]({0}).", 'https://aka.ms/allow-vscode-popup'), true) }]
                        },
                        buttons: [
                            {
                                label: (0, nls_js_1.localize)({ key: 'retry', comment: ['&& denotes a mnemonic'] }, "&&Retry"),
                                run: () => this.workspaceProvider.open(workspace, options)
                            }
                        ],
                        cancelButton: true
                    });
                }
            }
            async toggleFullScreen(targetWindow) {
                const target = this.layoutService.getContainer(targetWindow);
                // Chromium
                if (targetWindow.document.fullscreen !== undefined) {
                    if (!targetWindow.document.fullscreen) {
                        try {
                            return await target.requestFullscreen();
                        }
                        catch (error) {
                            this.logService.warn('toggleFullScreen(): requestFullscreen failed'); // https://developer.mozilla.org/en-US/docs/Web/API/Element/requestFullscreen
                        }
                    }
                    else {
                        try {
                            return await targetWindow.document.exitFullscreen();
                        }
                        catch (error) {
                            this.logService.warn('toggleFullScreen(): exitFullscreen failed');
                        }
                    }
                }
                const webkitDocument = targetWindow.document;
                const webkitElement = target;
                if (webkitDocument.webkitIsFullScreen !== undefined) {
                    try {
                        if (!webkitDocument.webkitIsFullScreen) {
                            webkitElement.webkitRequestFullscreen(); // it's async, but doesn't return a real promise
                        }
                        else {
                            webkitDocument.webkitExitFullscreen(); // it's async, but doesn't return a real promise
                        }
                    }
                    catch {
                        this.logService.warn('toggleFullScreen(): requestFullscreen/exitFullscreen failed');
                    }
                }
            }
            async moveTop(targetWindow) {
                // There seems to be no API to bring a window to front in browsers
            }
            async getCursorScreenPoint() {
                return undefined;
            }
            async getWindows(options) {
                const activeWindow = (0, dom_js_1.getActiveWindow)();
                const activeWindowId = (0, dom_js_1.getWindowId)(activeWindow);
                // Main window
                const result = [{
                        id: activeWindowId,
                        title: activeWindow.document.title,
                        workspace: (0, workspace_js_1.toWorkspaceIdentifier)(this.contextService.getWorkspace()),
                        dirty: false
                    }];
                // Auxiliary windows
                if (options.includeAuxiliaryWindows) {
                    for (const { window } of (0, dom_js_1.getWindows)()) {
                        const windowId = (0, dom_js_1.getWindowId)(window);
                        if (windowId !== activeWindowId && (0, window_js_2.isAuxiliaryWindow)(window)) {
                            result.push({
                                id: windowId,
                                title: window.document.title,
                                parentId: activeWindowId
                            });
                        }
                    }
                }
                return result;
            }
            //#endregion
            //#region Lifecycle
            async restart() {
                this.reload();
            }
            async reload() {
                await this.handleExpectedShutdown(lifecycle_js_2.ShutdownReason.RELOAD);
                window_js_2.mainWindow.location.reload();
            }
            async close() {
                await this.handleExpectedShutdown(lifecycle_js_2.ShutdownReason.CLOSE);
                window_js_2.mainWindow.close();
            }
            async withExpectedShutdown(expectedShutdownTask) {
                const previousShutdownReason = this.shutdownReason;
                try {
                    this.shutdownReason = HostShutdownReason.Api;
                    return await expectedShutdownTask();
                }
                finally {
                    this.shutdownReason = previousShutdownReason;
                }
            }
            async handleExpectedShutdown(reason) {
                // Update shutdown reason in a way that we do
                // not show a dialog because this is a expected
                // shutdown.
                this.shutdownReason = HostShutdownReason.Api;
                // Signal shutdown reason to lifecycle
                return this.lifecycleService.withExpectedShutdown(reason);
            }
            //#endregion
            //#region Screenshots
            async getScreenshot() {
                // Gets a screenshot from the browser. This gets the screenshot via the browser's display
                // media API which will typically offer a picker of all available screens and windows for
                // the user to select. Using the video stream provided by the display media API, this will
                // capture a single frame of the video and convert it to a JPEG image.
                const store = new lifecycle_js_1.DisposableStore();
                // Create a video element to play the captured screen source
                const video = document.createElement('video');
                store.add((0, lifecycle_js_1.toDisposable)(() => video.remove()));
                let stream;
                try {
                    // Create a stream from the screen source (capture screen without audio)
                    stream = await navigator.mediaDevices.getDisplayMedia({
                        audio: false,
                        video: true
                    });
                    // Set the stream as the source of the video element
                    video.srcObject = stream;
                    video.play();
                    // Wait for the video to load properly before capturing the screenshot
                    await Promise.all([
                        new Promise(r => store.add((0, dom_js_1.addDisposableListener)(video, 'loadedmetadata', () => r()))),
                        new Promise(r => store.add((0, dom_js_1.addDisposableListener)(video, 'canplaythrough', () => r())))
                    ]);
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        return undefined;
                    }
                    // Draw the portion of the video (x, y) with the specified width and height
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    // Convert the canvas to a Blob (JPEG format), use .95 for quality
                    const blob = await new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/jpeg', 0.95));
                    if (!blob) {
                        throw new Error('Failed to create blob from canvas');
                    }
                    const buf = await blob.bytes();
                    return buffer_js_1.VSBuffer.wrap(buf);
                }
                catch (error) {
                    console.error('Error taking screenshot:', error);
                    return undefined;
                }
                finally {
                    store.dispose();
                    if (stream) {
                        for (const track of stream.getTracks()) {
                            track.stop();
                        }
                    }
                }
            }
            async getBrowserId() {
                return undefined;
            }
            //#endregion
            //#region Native Handle
            async getNativeWindowHandle(_windowId) {
                return undefined;
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_onDidChangeFocus_decorators = [decorators_js_1.memoize];
            _get_onDidChangeActiveWindow_decorators = [decorators_js_1.memoize];
            _get_onDidChangeFullScreen_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_onDidChangeFocus_decorators, { kind: "getter", name: "onDidChangeFocus", static: false, private: false, access: { has: obj => "onDidChangeFocus" in obj, get: obj => obj.onDidChangeFocus }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_onDidChangeActiveWindow_decorators, { kind: "getter", name: "onDidChangeActiveWindow", static: false, private: false, access: { has: obj => "onDidChangeActiveWindow" in obj, get: obj => obj.onDidChangeActiveWindow }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_onDidChangeFullScreen_decorators, { kind: "getter", name: "onDidChangeFullScreen", static: false, private: false, access: { has: obj => "onDidChangeFullScreen" in obj, get: obj => obj.onDidChangeFullScreen }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.BrowserHostService = BrowserHostService;
(0, extensions_js_1.registerSingleton)(host_js_1.IHostService, BrowserHostService, extensions_js_1.InstantiationType.Delayed);
