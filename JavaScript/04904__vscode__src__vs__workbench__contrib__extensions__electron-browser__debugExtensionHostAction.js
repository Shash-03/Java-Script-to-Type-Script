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
exports.DebugExtensionsContribution = exports.DebugExtensionHostInNewWindowAction = exports.DebugExtensionHostInDevToolsAction = void 0;
const codicons_js_1 = require("../../../../base/common/codicons.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const ports_js_1 = require("../../../../base/common/ports.js");
const nls = __importStar(require("../../../../nls.js"));
const actionCommonCategories_js_1 = require("../../../../platform/action/common/actionCommonCategories.js");
const actions_js_1 = require("../../../../platform/actions/common/actions.js");
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const native_js_1 = require("../../../../platform/native/common/native.js");
const productService_js_1 = require("../../../../platform/product/common/productService.js");
const progress_js_1 = require("../../../../platform/progress/common/progress.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const contextkeys_js_1 = require("../../../common/contextkeys.js");
const extensionHostKind_js_1 = require("../../../services/extensions/common/extensionHostKind.js");
const extensions_js_1 = require("../../../services/extensions/common/extensions.js");
const host_js_1 = require("../../../services/host/browser/host.js");
const runtimeExtensionsEditor_js_1 = require("./runtimeExtensionsEditor.js");
const quickInput_js_1 = require("../../../../platform/quickinput/common/quickInput.js");
class DebugExtensionHostInDevToolsAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.extensions.action.devtoolsExtensionHost',
            title: nls.localize2('openDevToolsForExtensionHost', 'Debug Extension Host In Dev Tools'),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            icon: codicons_js_1.Codicon.debugStart,
        });
    }
    async run(accessor) {
        const extensionService = accessor.get(extensions_js_1.IExtensionService);
        const nativeHostService = accessor.get(native_js_1.INativeHostService);
        const quickInputService = accessor.get(quickInput_js_1.IQuickInputService);
        const inspectPorts = await extensionService.getInspectPorts(extensionHostKind_js_1.ExtensionHostKind.LocalProcess, true);
        if (inspectPorts.length === 0) {
            console.log('[devtoolsExtensionHost] No extension host inspect ports found.');
            return;
        }
        const items = inspectPorts.filter(portInfo => portInfo.devtoolsUrl).map(portInfo => ({
            label: portInfo.devtoolsLabel ?? `${portInfo.host}:${portInfo.port}`,
            detail: `${portInfo.host}:${portInfo.port}`,
            portInfo: portInfo
        }));
        if (items.length === 1) {
            const portInfo = items[0].portInfo;
            nativeHostService.openDevToolsWindow(portInfo.devtoolsUrl);
            return;
        }
        const selected = await quickInputService.pick(items, {
            placeHolder: nls.localize('selectExtensionHost', "Pick extension host"),
            matchOnDetail: true,
        });
        if (selected) {
            const portInfo = selected.portInfo;
            nativeHostService.openDevToolsWindow(portInfo.devtoolsUrl);
        }
    }
}
exports.DebugExtensionHostInDevToolsAction = DebugExtensionHostInDevToolsAction;
class DebugExtensionHostInNewWindowAction extends actions_js_1.Action2 {
    constructor() {
        super({
            id: 'workbench.extensions.action.debugExtensionHost',
            title: nls.localize2('debugExtensionHost', "Debug Extension Host In New Window"),
            category: actionCommonCategories_js_1.Categories.Developer,
            f1: true,
            icon: codicons_js_1.Codicon.debugStart,
            menu: {
                id: actions_js_1.MenuId.EditorTitle,
                when: contextkeys_js_1.ActiveEditorContext.isEqualTo(runtimeExtensionsEditor_js_1.RuntimeExtensionsEditor.ID),
                group: 'navigation',
            }
        });
    }
    run(accessor) {
        const nativeHostService = accessor.get(native_js_1.INativeHostService);
        const dialogService = accessor.get(dialogs_js_1.IDialogService);
        const extensionService = accessor.get(extensions_js_1.IExtensionService);
        const productService = accessor.get(productService_js_1.IProductService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const hostService = accessor.get(host_js_1.IHostService);
        extensionService.getInspectPorts(extensionHostKind_js_1.ExtensionHostKind.LocalProcess, false).then(async (inspectPorts) => {
            if (inspectPorts.length === 0) {
                const res = await dialogService.confirm({
                    message: nls.localize('restart1', "Debug Extensions"),
                    detail: nls.localize('restart2', "In order to debug extensions a restart is required. Do you want to restart '{0}' now?", productService.nameLong),
                    primaryButton: nls.localize({ key: 'restart3', comment: ['&& denotes a mnemonic'] }, "&&Restart")
                });
                if (res.confirmed) {
                    await nativeHostService.relaunch({ addArgs: [`--inspect-extensions=${(0, ports_js_1.randomPort)()}`] });
                }
                return;
            }
            if (inspectPorts.length > 1) {
                // TODO
                console.warn(`There are multiple extension hosts available for debugging. Picking the first one...`);
            }
            const s = instantiationService.createInstance(Storage);
            s.storeDebugOnNewWindow(inspectPorts[0].port);
            hostService.openWindow();
        });
    }
}
exports.DebugExtensionHostInNewWindowAction = DebugExtensionHostInNewWindowAction;
class Storage {
    constructor(_storageService) {
        this._storageService = _storageService;
    }
    storeDebugOnNewWindow(targetPort) {
        this._storageService.store('debugExtensionHost.debugPort', targetPort, storage_js_1.StorageScope.APPLICATION, storage_js_1.StorageTarget.MACHINE);
    }
    getAndDeleteDebugPortIfSet() {
        const port = this._storageService.getNumber('debugExtensionHost.debugPort', storage_js_1.StorageScope.APPLICATION);
        if (port !== undefined) {
            this._storageService.remove('debugExtensionHost.debugPort', storage_js_1.StorageScope.APPLICATION);
        }
        return port;
    }
}
class DebugExtensionsContribution extends lifecycle_js_1.Disposable {
    constructor(_debugService, _instantiationService, _progressService) {
        super();
        this._debugService = _debugService;
        this._instantiationService = _instantiationService;
        const storage = this._instantiationService.createInstance(Storage);
        const port = storage.getAndDeleteDebugPortIfSet();
        if (port !== undefined) {
            _progressService.withProgress({
                location: progress_js_1.ProgressLocation.Notification,
                title: nls.localize('debugExtensionHost.progress', "Attaching Debugger To Extension Host"),
            }, async (p) => {
                // eslint-disable-next-line local/code-no-dangerous-type-assertions
                await this._debugService.startDebugging(undefined, {
                    type: 'node',
                    name: nls.localize('debugExtensionHost.launch.name', "Attach Extension Host"),
                    request: 'attach',
                    port,
                    trace: true,
                    // resolve source maps everywhere:
                    resolveSourceMapLocations: null,
                    // announces sources eagerly for the loaded scripts view:
                    eagerSources: true,
                    // source maps of published VS Code are on the CDN and can take a while to load
                    timeouts: {
                        sourceMapMinPause: 30000,
                        sourceMapCumulativePause: 300000,
                    },
                });
            });
        }
    }
}
exports.DebugExtensionsContribution = DebugExtensionsContribution;
