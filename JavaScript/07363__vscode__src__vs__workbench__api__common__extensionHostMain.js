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
exports.ExtensionHostMain = exports.ErrorHandler = void 0;
const errors = __importStar(require("../../../base/common/errors.js"));
const performance = __importStar(require("../../../base/common/performance.js"));
const uri_js_1 = require("../../../base/common/uri.js");
const extHost_protocol_js_1 = require("./extHost.protocol.js");
const rpcProtocol_js_1 = require("../../services/extensions/common/rpcProtocol.js");
const extensions_js_1 = require("../../../platform/extensions/common/extensions.js");
const log_js_1 = require("../../../platform/log/common/log.js");
const extensions_js_2 = require("../../../platform/instantiation/common/extensions.js");
const serviceCollection_js_1 = require("../../../platform/instantiation/common/serviceCollection.js");
const extHostInitDataService_js_1 = require("./extHostInitDataService.js");
const instantiationService_js_1 = require("../../../platform/instantiation/common/instantiationService.js");
const extHostRpcService_js_1 = require("./extHostRpcService.js");
const extHostUriTransformerService_js_1 = require("./extHostUriTransformerService.js");
const extHostExtensionService_js_1 = require("./extHostExtensionService.js");
const extHostTelemetry_js_1 = require("./extHostTelemetry.js");
const extHostApiDeprecationService_js_1 = require("./extHostApiDeprecationService.js");
class ErrorHandler {
    static async installEarlyHandler(accessor) {
        // increase number of stack frames (from 10, https://github.com/v8/v8/wiki/Stack-Trace-API)
        Error.stackTraceLimit = 100;
        // does NOT dependent of extension information, can be installed immediately, and simply forwards
        // to the log service and main thread errors
        const logService = accessor.get(log_js_1.ILogService);
        const rpcService = accessor.get(extHostRpcService_js_1.IExtHostRpcService);
        const mainThreadErrors = rpcService.getProxy(extHost_protocol_js_1.MainContext.MainThreadErrors);
        errors.setUnexpectedErrorHandler(err => {
            logService.error(err);
            const data = errors.transformErrorForSerialization(err);
            mainThreadErrors.$onUnexpectedError(data);
        });
    }
    static async installFullHandler(accessor) {
        // uses extension knowledges to correlate errors with extensions
        const logService = accessor.get(log_js_1.ILogService);
        const rpcService = accessor.get(extHostRpcService_js_1.IExtHostRpcService);
        const extensionService = accessor.get(extHostExtensionService_js_1.IExtHostExtensionService);
        const extensionTelemetry = accessor.get(extHostTelemetry_js_1.IExtHostTelemetry);
        const apiDeprecationService = accessor.get(extHostApiDeprecationService_js_1.IExtHostApiDeprecationService);
        const mainThreadExtensions = rpcService.getProxy(extHost_protocol_js_1.MainContext.MainThreadExtensionService);
        const mainThreadErrors = rpcService.getProxy(extHost_protocol_js_1.MainContext.MainThreadErrors);
        const extensionsRegistry = await extensionService.getExtensionRegistry();
        const extensionsMap = await extensionService.getExtensionPathIndex();
        const extensionErrors = new WeakMap();
        // PART 1
        // set the prepareStackTrace-handle and use it as a side-effect to associate errors
        // with extensions - this works by looking up callsites in the extension path index
        function prepareStackTraceAndFindExtension(error, stackTrace) {
            if (extensionErrors.has(error)) {
                return extensionErrors.get(error).stack;
            }
            let stackTraceMessage = '';
            let extension;
            let fileName;
            for (const call of stackTrace) {
                stackTraceMessage += `\n\tat ${call.toString()}`;
                fileName = call.getFileName();
                if (!extension && fileName) {
                    extension = extensionsMap.findSubstr(uri_js_1.URI.file(fileName));
                }
            }
            const result = `${error.name || 'Error'}: ${error.message || ''}${stackTraceMessage}`;
            extensionErrors.set(error, { extensionIdentifier: extension?.identifier, stack: result });
            return result;
        }
        const _wasWrapped = Symbol('prepareStackTrace wrapped');
        let _prepareStackTrace = prepareStackTraceAndFindExtension;
        Object.defineProperty(Error, 'prepareStackTrace', {
            configurable: false,
            get() {
                return _prepareStackTrace;
            },
            set(v) {
                if (v === prepareStackTraceAndFindExtension || !v || v[_wasWrapped]) {
                    _prepareStackTrace = v || prepareStackTraceAndFindExtension;
                    return;
                }
                _prepareStackTrace = function (error, stackTrace) {
                    prepareStackTraceAndFindExtension(error, stackTrace);
                    return v.call(Error, error, stackTrace);
                };
                Object.assign(_prepareStackTrace, { [_wasWrapped]: true });
            },
        });
        // PART 2
        // set the unexpectedErrorHandler and check for extensions that have been identified as
        // having caused the error. Note that the runtime order is actually reversed, the code
        // below accesses the stack-property which triggers the code above
        errors.setUnexpectedErrorHandler(err => {
            if (!errors.PendingMigrationError.is(err)) {
                logService.error(err);
            }
            const errorData = errors.transformErrorForSerialization(err);
            let extension;
            if (err instanceof extensions_js_1.ExtensionError) {
                extension = err.extension;
            }
            else {
                const stackData = extensionErrors.get(err);
                extension = stackData?.extensionIdentifier;
            }
            if (!extension) {
                return;
            }
            if (errors.PendingMigrationError.is(err)) {
                // report pending migration via the API deprecation service which (1) informs the extensions author during
                // dev-time and (2) collects telemetry so that we can reach out too
                const extensionDesc = extensionsRegistry.getExtensionDescription(extension);
                if (extensionDesc) {
                    apiDeprecationService.report(err.name, extensionDesc, `${err.message}\n FROM: ${err.stack}`);
                }
            }
            else {
                mainThreadExtensions.$onExtensionRuntimeError(extension, errorData);
                const reported = extensionTelemetry.onExtensionError(extension, err);
                logService.trace('forwarded error to extension?', reported, extension);
            }
        });
        errors.errorHandler.addListener(err => {
            mainThreadErrors.$onUnexpectedError(err);
        });
    }
}
exports.ErrorHandler = ErrorHandler;
class ExtensionHostMain {
    constructor(protocol, initData, hostUtils, uriTransformer, messagePorts) {
        this._hostUtils = hostUtils;
        this._rpcProtocol = new rpcProtocol_js_1.RPCProtocol(protocol, null, uriTransformer);
        // ensure URIs are transformed and revived
        initData = ExtensionHostMain._transform(initData, this._rpcProtocol);
        // bootstrap services
        const services = new serviceCollection_js_1.ServiceCollection(...(0, extensions_js_2.getSingletonServiceDescriptors)());
        services.set(extHostInitDataService_js_1.IExtHostInitDataService, { _serviceBrand: undefined, ...initData, messagePorts });
        services.set(extHostRpcService_js_1.IExtHostRpcService, new extHostRpcService_js_1.ExtHostRpcService(this._rpcProtocol));
        services.set(extHostUriTransformerService_js_1.IURITransformerService, new extHostUriTransformerService_js_1.URITransformerService(uriTransformer));
        services.set(extHostExtensionService_js_1.IHostUtils, hostUtils);
        const instaService = new instantiationService_js_1.InstantiationService(services, true);
        instaService.invokeFunction(ErrorHandler.installEarlyHandler);
        // ugly self - inject
        this._logService = instaService.invokeFunction(accessor => accessor.get(log_js_1.ILogService));
        performance.mark(`code/extHost/didCreateServices`);
        if (this._hostUtils.pid) {
            this._logService.info(`Extension host with pid ${this._hostUtils.pid} started`);
        }
        else {
            this._logService.info(`Extension host started`);
        }
        this._logService.trace('initData', initData);
        // ugly self - inject
        // must call initialize *after* creating the extension service
        // because `initialize` itself creates instances that depend on it
        this._extensionService = instaService.invokeFunction(accessor => accessor.get(extHostExtensionService_js_1.IExtHostExtensionService));
        this._extensionService.initialize();
        // install error handler that is extension-aware
        instaService.invokeFunction(ErrorHandler.installFullHandler);
    }
    async asBrowserUri(uri) {
        const mainThreadExtensionsProxy = this._rpcProtocol.getProxy(extHost_protocol_js_1.MainContext.MainThreadExtensionService);
        return uri_js_1.URI.revive(await mainThreadExtensionsProxy.$asBrowserUri(uri));
    }
    terminate(reason) {
        this._extensionService.terminate(reason);
    }
    static _transform(initData, rpcProtocol) {
        initData.extensions.allExtensions.forEach((ext) => {
            ext.extensionLocation = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(ext.extensionLocation));
        });
        initData.environment.appRoot = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.environment.appRoot));
        const extDevLocs = initData.environment.extensionDevelopmentLocationURI;
        if (extDevLocs) {
            initData.environment.extensionDevelopmentLocationURI = extDevLocs.map(url => uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(url)));
        }
        initData.environment.extensionTestsLocationURI = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.environment.extensionTestsLocationURI));
        initData.environment.globalStorageHome = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.environment.globalStorageHome));
        initData.environment.workspaceStorageHome = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.environment.workspaceStorageHome));
        initData.nlsBaseUrl = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.nlsBaseUrl));
        initData.logsLocation = uri_js_1.URI.revive(rpcProtocol.transformIncomingURIs(initData.logsLocation));
        initData.workspace = rpcProtocol.transformIncomingURIs(initData.workspace);
        return initData;
    }
}
exports.ExtensionHostMain = ExtensionHostMain;
