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
exports.DarwinUpdateService = void 0;
const electron = __importStar(require("electron"));
const decorators_js_1 = require("../../../base/common/decorators.js");
const event_js_1 = require("../../../base/common/event.js");
const hash_js_1 = require("../../../base/common/hash.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const update_js_1 = require("../common/update.js");
const abstractUpdateService_js_1 = require("./abstractUpdateService.js");
let DarwinUpdateService = (() => {
    var _a;
    let _classSuper = abstractUpdateService_js_1.AbstractUpdateService;
    let _instanceExtraInitializers = [];
    let _get_onRawError_decorators;
    let _get_onRawUpdateNotAvailable_decorators;
    let _get_onRawUpdateAvailable_decorators;
    let _get_onRawUpdateDownloaded_decorators;
    return _a = class DarwinUpdateService extends _classSuper {
            get onRawError() { return event_js_1.Event.fromNodeEventEmitter(electron.autoUpdater, 'error', (_, message) => message); }
            get onRawUpdateNotAvailable() { return event_js_1.Event.fromNodeEventEmitter(electron.autoUpdater, 'update-not-available'); }
            get onRawUpdateAvailable() { return event_js_1.Event.fromNodeEventEmitter(electron.autoUpdater, 'update-available'); }
            get onRawUpdateDownloaded() { return event_js_1.Event.fromNodeEventEmitter(electron.autoUpdater, 'update-downloaded', (_, releaseNotes, version, timestamp) => ({ version, productVersion: version, timestamp })); }
            constructor(lifecycleMainService, configurationService, telemetryService, environmentMainService, requestService, logService, productService) {
                super(lifecycleMainService, configurationService, environmentMainService, requestService, logService, productService);
                this.telemetryService = (__runInitializers(this, _instanceExtraInitializers), telemetryService);
                this.disposables = new lifecycle_js_1.DisposableStore();
                lifecycleMainService.setRelaunchHandler(this);
            }
            handleRelaunch(options) {
                if (options?.addArgs || options?.removeArgs) {
                    return false; // we cannot apply an update and restart with different args
                }
                if (this.state.type !== update_js_1.StateType.Ready) {
                    return false; // we only handle the relaunch when we have a pending update
                }
                this.logService.trace('update#handleRelaunch(): running raw#quitAndInstall()');
                this.doQuitAndInstall();
                return true;
            }
            async initialize() {
                await super.initialize();
                this.onRawError(this.onError, this, this.disposables);
                this.onRawUpdateAvailable(this.onUpdateAvailable, this, this.disposables);
                this.onRawUpdateDownloaded(this.onUpdateDownloaded, this, this.disposables);
                this.onRawUpdateNotAvailable(this.onUpdateNotAvailable, this, this.disposables);
            }
            onError(err) {
                this.telemetryService.publicLog2('update:error', { messageHash: String((0, hash_js_1.hash)(String(err))) });
                this.logService.error('UpdateService error:', err);
                // only show message when explicitly checking for updates
                const message = (this.state.type === update_js_1.StateType.CheckingForUpdates && this.state.explicit) ? err : undefined;
                this.setState(update_js_1.State.Idle(update_js_1.UpdateType.Archive, message));
            }
            buildUpdateFeedUrl(quality) {
                let assetID;
                if (!this.productService.darwinUniversalAssetId) {
                    assetID = process.arch === 'x64' ? 'darwin' : 'darwin-arm64';
                }
                else {
                    assetID = this.productService.darwinUniversalAssetId;
                }
                const url = (0, abstractUpdateService_js_1.createUpdateURL)(assetID, quality, this.productService);
                try {
                    electron.autoUpdater.setFeedURL({ url });
                }
                catch (e) {
                    // application is very likely not signed
                    this.logService.error('Failed to set update feed URL', e);
                    return undefined;
                }
                return url;
            }
            doCheckForUpdates(explicit) {
                if (!this.url) {
                    return;
                }
                this.setState(update_js_1.State.CheckingForUpdates(explicit));
                const url = explicit ? this.url : `${this.url}?bg=true`;
                electron.autoUpdater.setFeedURL({ url });
                electron.autoUpdater.checkForUpdates();
            }
            onUpdateAvailable() {
                if (this.state.type !== update_js_1.StateType.CheckingForUpdates) {
                    return;
                }
                this.setState(update_js_1.State.Downloading);
            }
            onUpdateDownloaded(update) {
                if (this.state.type !== update_js_1.StateType.Downloading) {
                    return;
                }
                this.setState(update_js_1.State.Downloaded(update));
                this.telemetryService.publicLog2('update:downloaded', { newVersion: update.version });
                this.setState(update_js_1.State.Ready(update));
            }
            onUpdateNotAvailable() {
                if (this.state.type !== update_js_1.StateType.CheckingForUpdates) {
                    return;
                }
                this.setState(update_js_1.State.Idle(update_js_1.UpdateType.Archive));
            }
            doQuitAndInstall() {
                this.logService.trace('update#quitAndInstall(): running raw#quitAndInstall()');
                electron.autoUpdater.quitAndInstall();
            }
            dispose() {
                this.disposables.dispose();
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_onRawError_decorators = [decorators_js_1.memoize];
            _get_onRawUpdateNotAvailable_decorators = [decorators_js_1.memoize];
            _get_onRawUpdateAvailable_decorators = [decorators_js_1.memoize];
            _get_onRawUpdateDownloaded_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_onRawError_decorators, { kind: "getter", name: "onRawError", static: false, private: false, access: { has: obj => "onRawError" in obj, get: obj => obj.onRawError }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_onRawUpdateNotAvailable_decorators, { kind: "getter", name: "onRawUpdateNotAvailable", static: false, private: false, access: { has: obj => "onRawUpdateNotAvailable" in obj, get: obj => obj.onRawUpdateNotAvailable }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_onRawUpdateAvailable_decorators, { kind: "getter", name: "onRawUpdateAvailable", static: false, private: false, access: { has: obj => "onRawUpdateAvailable" in obj, get: obj => obj.onRawUpdateAvailable }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_onRawUpdateDownloaded_decorators, { kind: "getter", name: "onRawUpdateDownloaded", static: false, private: false, access: { has: obj => "onRawUpdateDownloaded" in obj, get: obj => obj.onRawUpdateDownloaded }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.DarwinUpdateService = DarwinUpdateService;
