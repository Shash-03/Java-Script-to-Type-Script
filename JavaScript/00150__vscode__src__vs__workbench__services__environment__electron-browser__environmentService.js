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
exports.NativeWorkbenchEnvironmentService = exports.INativeWorkbenchEnvironmentService = void 0;
const environment_js_1 = require("../../../../platform/environment/common/environment.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const environmentService_js_1 = require("../../../../platform/environment/common/environmentService.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const network_js_1 = require("../../../../base/common/network.js");
const resources_js_1 = require("../../../../base/common/resources.js");
exports.INativeWorkbenchEnvironmentService = (0, instantiation_js_1.refineServiceDecorator)(environment_js_1.IEnvironmentService);
let NativeWorkbenchEnvironmentService = (() => {
    var _a;
    let _classSuper = environmentService_js_1.AbstractNativeEnvironmentService;
    let _instanceExtraInitializers = [];
    let _get_mainPid_decorators;
    let _get_machineId_decorators;
    let _get_sqmId_decorators;
    let _get_devDeviceId_decorators;
    let _get_remoteAuthority_decorators;
    let _get_expectsResolverExtension_decorators;
    let _get_execPath_decorators;
    let _get_backupPath_decorators;
    let _get_window_decorators;
    let _get_windowLogsPath_decorators;
    let _get_logFile_decorators;
    let _get_extHostLogsPath_decorators;
    let _get_webviewExternalEndpoint_decorators;
    let _get_skipReleaseNotes_decorators;
    let _get_skipWelcome_decorators;
    let _get_logExtensionHostCommunication_decorators;
    let _get_enableSmokeTestDriver_decorators;
    let _get_extensionEnabledProposedApi_decorators;
    let _get_os_decorators;
    let _get_filesToOpenOrCreate_decorators;
    let _get_filesToDiff_decorators;
    let _get_filesToMerge_decorators;
    let _get_filesToWait_decorators;
    return _a = class NativeWorkbenchEnvironmentService extends _classSuper {
            get mainPid() { return this.configuration.mainPid; }
            get machineId() { return this.configuration.machineId; }
            get sqmId() { return this.configuration.sqmId; }
            get devDeviceId() { return this.configuration.devDeviceId; }
            get remoteAuthority() { return this.configuration.remoteAuthority; }
            get expectsResolverExtension() { return !!this.configuration.remoteAuthority?.includes('+'); }
            get execPath() { return this.configuration.execPath; }
            get backupPath() { return this.configuration.backupPath; }
            get window() {
                return {
                    id: this.configuration.windowId,
                    handle: this.configuration.handle,
                    colorScheme: this.configuration.colorScheme,
                    maximized: this.configuration.maximized,
                    accessibilitySupport: this.configuration.accessibilitySupport,
                    perfMarks: this.configuration.perfMarks,
                    isInitialStartup: this.configuration.isInitialStartup,
                    isCodeCaching: typeof this.configuration.codeCachePath === 'string'
                };
            }
            get windowLogsPath() { return (0, resources_js_1.joinPath)(this.logsHome, `window${this.configuration.windowId}`); }
            get logFile() { return (0, resources_js_1.joinPath)(this.windowLogsPath, `renderer.log`); }
            get extHostLogsPath() { return (0, resources_js_1.joinPath)(this.windowLogsPath, 'exthost'); }
            get webviewExternalEndpoint() { return `${network_js_1.Schemas.vscodeWebview}://{{uuid}}`; }
            get skipReleaseNotes() { return !!this.args['skip-release-notes']; }
            get skipWelcome() { return !!this.args['skip-welcome']; }
            get logExtensionHostCommunication() { return !!this.args.logExtensionHostCommunication; }
            get enableSmokeTestDriver() { return !!this.args['enable-smoke-test-driver']; }
            get extensionEnabledProposedApi() {
                if (Array.isArray(this.args['enable-proposed-api'])) {
                    return this.args['enable-proposed-api'];
                }
                if ('enable-proposed-api' in this.args) {
                    return [];
                }
                return undefined;
            }
            get os() { return this.configuration.os; }
            get filesToOpenOrCreate() { return this.configuration.filesToOpenOrCreate; }
            get filesToDiff() { return this.configuration.filesToDiff; }
            get filesToMerge() { return this.configuration.filesToMerge; }
            get filesToWait() { return this.configuration.filesToWait; }
            constructor(configuration, productService) {
                super(configuration, { homeDir: configuration.homeDir, tmpDir: configuration.tmpDir, userDataDir: configuration.userDataDir }, productService);
                this.configuration = (__runInitializers(this, _instanceExtraInitializers), configuration);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_mainPid_decorators = [decorators_js_1.memoize];
            _get_machineId_decorators = [decorators_js_1.memoize];
            _get_sqmId_decorators = [decorators_js_1.memoize];
            _get_devDeviceId_decorators = [decorators_js_1.memoize];
            _get_remoteAuthority_decorators = [decorators_js_1.memoize];
            _get_expectsResolverExtension_decorators = [decorators_js_1.memoize];
            _get_execPath_decorators = [decorators_js_1.memoize];
            _get_backupPath_decorators = [decorators_js_1.memoize];
            _get_window_decorators = [decorators_js_1.memoize];
            _get_windowLogsPath_decorators = [decorators_js_1.memoize];
            _get_logFile_decorators = [decorators_js_1.memoize];
            _get_extHostLogsPath_decorators = [decorators_js_1.memoize];
            _get_webviewExternalEndpoint_decorators = [decorators_js_1.memoize];
            _get_skipReleaseNotes_decorators = [decorators_js_1.memoize];
            _get_skipWelcome_decorators = [decorators_js_1.memoize];
            _get_logExtensionHostCommunication_decorators = [decorators_js_1.memoize];
            _get_enableSmokeTestDriver_decorators = [decorators_js_1.memoize];
            _get_extensionEnabledProposedApi_decorators = [decorators_js_1.memoize];
            _get_os_decorators = [decorators_js_1.memoize];
            _get_filesToOpenOrCreate_decorators = [decorators_js_1.memoize];
            _get_filesToDiff_decorators = [decorators_js_1.memoize];
            _get_filesToMerge_decorators = [decorators_js_1.memoize];
            _get_filesToWait_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_mainPid_decorators, { kind: "getter", name: "mainPid", static: false, private: false, access: { has: obj => "mainPid" in obj, get: obj => obj.mainPid }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_machineId_decorators, { kind: "getter", name: "machineId", static: false, private: false, access: { has: obj => "machineId" in obj, get: obj => obj.machineId }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_sqmId_decorators, { kind: "getter", name: "sqmId", static: false, private: false, access: { has: obj => "sqmId" in obj, get: obj => obj.sqmId }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_devDeviceId_decorators, { kind: "getter", name: "devDeviceId", static: false, private: false, access: { has: obj => "devDeviceId" in obj, get: obj => obj.devDeviceId }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_remoteAuthority_decorators, { kind: "getter", name: "remoteAuthority", static: false, private: false, access: { has: obj => "remoteAuthority" in obj, get: obj => obj.remoteAuthority }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_expectsResolverExtension_decorators, { kind: "getter", name: "expectsResolverExtension", static: false, private: false, access: { has: obj => "expectsResolverExtension" in obj, get: obj => obj.expectsResolverExtension }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_execPath_decorators, { kind: "getter", name: "execPath", static: false, private: false, access: { has: obj => "execPath" in obj, get: obj => obj.execPath }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_backupPath_decorators, { kind: "getter", name: "backupPath", static: false, private: false, access: { has: obj => "backupPath" in obj, get: obj => obj.backupPath }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_window_decorators, { kind: "getter", name: "window", static: false, private: false, access: { has: obj => "window" in obj, get: obj => obj.window }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_windowLogsPath_decorators, { kind: "getter", name: "windowLogsPath", static: false, private: false, access: { has: obj => "windowLogsPath" in obj, get: obj => obj.windowLogsPath }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_logFile_decorators, { kind: "getter", name: "logFile", static: false, private: false, access: { has: obj => "logFile" in obj, get: obj => obj.logFile }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_extHostLogsPath_decorators, { kind: "getter", name: "extHostLogsPath", static: false, private: false, access: { has: obj => "extHostLogsPath" in obj, get: obj => obj.extHostLogsPath }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_webviewExternalEndpoint_decorators, { kind: "getter", name: "webviewExternalEndpoint", static: false, private: false, access: { has: obj => "webviewExternalEndpoint" in obj, get: obj => obj.webviewExternalEndpoint }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_skipReleaseNotes_decorators, { kind: "getter", name: "skipReleaseNotes", static: false, private: false, access: { has: obj => "skipReleaseNotes" in obj, get: obj => obj.skipReleaseNotes }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_skipWelcome_decorators, { kind: "getter", name: "skipWelcome", static: false, private: false, access: { has: obj => "skipWelcome" in obj, get: obj => obj.skipWelcome }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_logExtensionHostCommunication_decorators, { kind: "getter", name: "logExtensionHostCommunication", static: false, private: false, access: { has: obj => "logExtensionHostCommunication" in obj, get: obj => obj.logExtensionHostCommunication }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_enableSmokeTestDriver_decorators, { kind: "getter", name: "enableSmokeTestDriver", static: false, private: false, access: { has: obj => "enableSmokeTestDriver" in obj, get: obj => obj.enableSmokeTestDriver }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_extensionEnabledProposedApi_decorators, { kind: "getter", name: "extensionEnabledProposedApi", static: false, private: false, access: { has: obj => "extensionEnabledProposedApi" in obj, get: obj => obj.extensionEnabledProposedApi }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_os_decorators, { kind: "getter", name: "os", static: false, private: false, access: { has: obj => "os" in obj, get: obj => obj.os }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_filesToOpenOrCreate_decorators, { kind: "getter", name: "filesToOpenOrCreate", static: false, private: false, access: { has: obj => "filesToOpenOrCreate" in obj, get: obj => obj.filesToOpenOrCreate }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_filesToDiff_decorators, { kind: "getter", name: "filesToDiff", static: false, private: false, access: { has: obj => "filesToDiff" in obj, get: obj => obj.filesToDiff }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_filesToMerge_decorators, { kind: "getter", name: "filesToMerge", static: false, private: false, access: { has: obj => "filesToMerge" in obj, get: obj => obj.filesToMerge }, metadata: _metadata }, null, _instanceExtraInitializers);
            __esDecorate(_a, null, _get_filesToWait_decorators, { kind: "getter", name: "filesToWait", static: false, private: false, access: { has: obj => "filesToWait" in obj, get: obj => obj.filesToWait }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.NativeWorkbenchEnvironmentService = NativeWorkbenchEnvironmentService;
