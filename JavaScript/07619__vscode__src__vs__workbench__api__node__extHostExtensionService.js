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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtHostExtensionService = void 0;
const performance = __importStar(require("../../../base/common/performance.js"));
const extHost_api_impl_js_1 = require("../common/extHost.api.impl.js");
const extHostRequireInterceptor_js_1 = require("../common/extHostRequireInterceptor.js");
const proxyResolver_js_1 = require("./proxyResolver.js");
const extHostExtensionService_js_1 = require("../common/extHostExtensionService.js");
const extHostDownloadService_js_1 = require("./extHostDownloadService.js");
const uri_js_1 = require("../../../base/common/uri.js");
const network_js_1 = require("../../../base/common/network.js");
const extHostTypes_js_1 = require("../common/extHostTypes.js");
const extHostCLIServer_js_1 = require("./extHostCLIServer.js");
const pfs_js_1 = require("../../../base/node/pfs.js");
const extHostConsoleForwarder_js_1 = require("./extHostConsoleForwarder.js");
const extHostDiskFileSystemProvider_js_1 = require("./extHostDiskFileSystemProvider.js");
const node_module_1 = __importDefault(require("node:module"));
const types_js_1 = require("../../../base/common/types.js");
const uuid_js_1 = require("../../../base/common/uuid.js");
const map_js_1 = require("../../../base/common/map.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const require = node_module_1.default.createRequire(import.meta.url);
class NodeModuleRequireInterceptor extends extHostRequireInterceptor_js_1.RequireInterceptor {
    _installInterceptor() {
        const that = this;
        const node_module = require('module');
        const originalLoad = node_module._load;
        node_module._load = function load(request, parent, isMain) {
            request = applyAlternatives(request);
            if (!that._factories.has(request)) {
                return originalLoad.apply(this, arguments);
            }
            return that._factories.get(request).load(request, uri_js_1.URI.file((0, pfs_js_1.realpathSync)(parent.filename)), request => originalLoad.apply(this, [request, parent, isMain]));
        };
        const originalLookup = node_module._resolveLookupPaths;
        node_module._resolveLookupPaths = (request, parent) => {
            return originalLookup.call(this, applyAlternatives(request), parent);
        };
        const originalResolveFilename = node_module._resolveFilename;
        node_module._resolveFilename = function resolveFilename(request, parent, isMain, options) {
            if (request === 'vsda' && Array.isArray(options?.paths) && options.paths.length === 0) {
                // ESM: ever since we moved to ESM, `require.main` will be `undefined` for extensions
                // Some extensions have been using `require.resolve('vsda', { paths: require.main.paths })`
                // to find the `vsda` module in our app root. To be backwards compatible with this pattern,
                // we help by filling in the `paths` array with the node modules paths of the current module.
                options.paths = node_module._nodeModulePaths(import.meta.dirname);
            }
            return originalResolveFilename.call(this, request, parent, isMain, options);
        };
        const applyAlternatives = (request) => {
            for (const alternativeModuleName of that._alternatives) {
                const alternative = alternativeModuleName(request);
                if (alternative) {
                    request = alternative;
                    break;
                }
            }
            return request;
        };
    }
}
class NodeModuleESMInterceptor extends extHostRequireInterceptor_js_1.RequireInterceptor {
    constructor() {
        super(...arguments);
        this._store = new lifecycle_js_1.DisposableStore();
    }
    static _createDataUri(scriptContent) {
        return `data:text/javascript;base64,${Buffer.from(scriptContent).toString('base64')}`;
    }
    dispose() {
        this._store.dispose();
    }
    _installInterceptor() {
        const apiInstances = new map_js_1.BidirectionalMap();
        const apiImportDataUrl = new Map();
        // define a global function that can be used to get API instances given a random key
        Object.defineProperty(globalThis, NodeModuleESMInterceptor._vscodeImportFnName, {
            enumerable: false,
            configurable: false,
            writable: false,
            value: (key) => {
                return apiInstances.getKey(key);
            }
        });
        const { port1, port2 } = new MessageChannel();
        let apiModuleFactory;
        // this is a workaround for the fact that the layer checker does not understand
        // that onmessage is NodeJS API here
        const port1LayerCheckerWorkaround = port1;
        port1LayerCheckerWorkaround.onmessage = (e) => {
            // Get the vscode-module factory - which is the same logic that's also used by
            // the CommonJS require interceptor
            if (!apiModuleFactory) {
                apiModuleFactory = this._factories.get('vscode');
                (0, types_js_1.assertType)(apiModuleFactory);
            }
            const { id, url } = e.data;
            const uri = uri_js_1.URI.parse(url);
            // Get or create the API instance. The interface is per extension and extensions are
            // looked up by the uri (e.data.url) and path containment.
            const apiInstance = apiModuleFactory.load('_not_used', uri, () => { throw new Error('CANNOT LOAD MODULE from here.'); });
            let key = apiInstances.get(apiInstance);
            if (!key) {
                key = (0, uuid_js_1.generateUuid)();
                apiInstances.set(apiInstance, key);
            }
            // Create and cache a data-url which is the import script for the API instance
            let scriptDataUrlSrc = apiImportDataUrl.get(key);
            if (!scriptDataUrlSrc) {
                const jsCode = `const _vscodeInstance = globalThis.${NodeModuleESMInterceptor._vscodeImportFnName}('${key}');\n\n${Object.keys(apiInstance).map((name => `export const ${name} = _vscodeInstance['${name}'];`)).join('\n')}`;
                scriptDataUrlSrc = NodeModuleESMInterceptor._createDataUri(jsCode);
                apiImportDataUrl.set(key, scriptDataUrlSrc);
            }
            port1.postMessage({
                id,
                url: scriptDataUrlSrc
            });
        };
        node_module_1.default.register(NodeModuleESMInterceptor._createDataUri(NodeModuleESMInterceptor._loaderScript), {
            parentURL: import.meta.url,
            data: { port: port2 },
            transferList: [port2],
        });
        this._store.add((0, lifecycle_js_1.toDisposable)(() => {
            port1.close();
            port2.close();
        }));
    }
}
// This string is a script that runs in the loader thread of NodeJS.
NodeModuleESMInterceptor._loaderScript = `
	let lookup;
	export const initialize = async (context) => {
		let requestIds = 0;
		const { port } = context;
		const pendingRequests = new Map();
		port.onmessage = (event) => {
			const { id, url } = event.data;
			pendingRequests.get(id)?.(url);
		};
		lookup = url => {
			// debugger;
			const myId = requestIds++;
			return new Promise((resolve) => {
				pendingRequests.set(myId, resolve);
				port.postMessage({ id: myId, url, });
			});
		};
	};
	export const resolve = async (specifier, context, nextResolve) => {
		if (specifier !== 'vscode' || !context.parentURL) {
			return nextResolve(specifier, context);
		}
		const otherUrl = await lookup(context.parentURL);
		return {
			url: otherUrl,
			shortCircuit: true,
		};
	};`;
NodeModuleESMInterceptor._vscodeImportFnName = `_VSCODE_IMPORT_VSCODE_API`;
class ExtHostExtensionService extends extHostExtensionService_js_1.AbstractExtHostExtensionService {
    constructor() {
        super(...arguments);
        this.extensionRuntime = extHostTypes_js_1.ExtensionRuntime.Node;
    }
    async _beforeAlmostReadyToRunExtensions() {
        // make sure console.log calls make it to the render
        this._instaService.createInstance(extHostConsoleForwarder_js_1.ExtHostConsoleForwarder);
        // initialize API and register actors
        const extensionApiFactory = this._instaService.invokeFunction(extHost_api_impl_js_1.createApiFactoryAndRegisterActors);
        // Register Download command
        this._instaService.createInstance(extHostDownloadService_js_1.ExtHostDownloadService);
        // Register CLI Server for ipc
        if (this._initData.remote.isRemote && this._initData.remote.authority) {
            const cliServer = this._instaService.createInstance(extHostCLIServer_js_1.CLIServer);
            process.env['VSCODE_IPC_HOOK_CLI'] = cliServer.ipcHandlePath;
        }
        // Register local file system shortcut
        this._instaService.createInstance(extHostDiskFileSystemProvider_js_1.ExtHostDiskFileSystemProvider);
        // Module loading tricks
        await this._instaService.createInstance(NodeModuleRequireInterceptor, extensionApiFactory, { mine: this._myRegistry, all: this._globalRegistry })
            .install();
        // ESM loading tricks
        await this._store.add(this._instaService.createInstance(NodeModuleESMInterceptor, extensionApiFactory, { mine: this._myRegistry, all: this._globalRegistry }))
            .install();
        performance.mark('code/extHost/didInitAPI');
        // Do this when extension service exists, but extensions are not being activated yet.
        const configProvider = await this._extHostConfiguration.getConfigProvider();
        await (0, proxyResolver_js_1.connectProxyResolver)(this._extHostWorkspace, configProvider, this, this._logService, this._mainThreadTelemetryProxy, this._initData, this._store);
        performance.mark('code/extHost/didInitProxyResolver');
    }
    _getEntryPoint(extensionDescription) {
        return extensionDescription.main;
    }
    async _doLoadModule(extension, module, activationTimesBuilder, mode) {
        if (module.scheme !== network_js_1.Schemas.file) {
            throw new Error(`Cannot load URI: '${module}', must be of file-scheme`);
        }
        let r = null;
        activationTimesBuilder.codeLoadingStart();
        this._logService.trace(`ExtensionService#loadModule [${mode}] -> ${module.toString(true)}`);
        this._logService.flush();
        const extensionId = extension?.identifier.value;
        if (extension) {
            await this._extHostLocalizationService.initializeLocalizedMessages(extension);
        }
        try {
            if (extensionId) {
                performance.mark(`code/extHost/willLoadExtensionCode/${extensionId}`);
            }
            if (mode === 'esm') {
                r = await Promise.resolve(`${module.toString(true)}`).then(s => __importStar(require(s)));
            }
            else {
                r = require(module.fsPath);
            }
        }
        finally {
            if (extensionId) {
                performance.mark(`code/extHost/didLoadExtensionCode/${extensionId}`);
            }
            activationTimesBuilder.codeLoadingStop();
        }
        return r;
    }
    async _loadCommonJSModule(extension, module, activationTimesBuilder) {
        return this._doLoadModule(extension, module, activationTimesBuilder, 'cjs');
    }
    async _loadESMModule(extension, module, activationTimesBuilder) {
        return this._doLoadModule(extension, module, activationTimesBuilder, 'esm');
    }
    async $setRemoteEnvironment(env) {
        if (!this._initData.remote.isRemote) {
            return;
        }
        for (const key in env) {
            const value = env[key];
            if (value === null) {
                delete process.env[key];
            }
            else {
                process.env[key] = value;
            }
        }
    }
}
exports.ExtHostExtensionService = ExtHostExtensionService;
