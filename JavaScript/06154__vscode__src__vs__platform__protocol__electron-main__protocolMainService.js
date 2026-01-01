"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProtocolMainService = void 0;
const electron_1 = require("electron");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const network_js_1 = require("../../../base/common/network.js");
const path_js_1 = require("../../../base/common/path.js");
const platform_js_1 = require("../../../base/common/platform.js");
const ternarySearchTree_js_1 = require("../../../base/common/ternarySearchTree.js");
const uri_js_1 = require("../../../base/common/uri.js");
const uuid_js_1 = require("../../../base/common/uuid.js");
const ipcMain_js_1 = require("../../../base/parts/ipc/electron-main/ipcMain.js");
class ProtocolMainService extends lifecycle_js_1.Disposable {
    constructor(environmentService, userDataProfilesService, logService) {
        super();
        this.environmentService = environmentService;
        this.logService = logService;
        this.validRoots = ternarySearchTree_js_1.TernarySearchTree.forPaths(!platform_js_1.isLinux);
        this.validExtensions = new Set(['.svg', '.png', '.jpg', '.jpeg', '.gif', '.bmp', '.webp', '.mp4', '.otf', '.ttf']); // https://github.com/microsoft/vscode/issues/119384
        // Define an initial set of roots we allow loading from
        // - appRoot	: all files installed as part of the app
        // - extensions : all files shipped from extensions
        // - storage    : all files in global and workspace storage (https://github.com/microsoft/vscode/issues/116735)
        this.addValidFileRoot(environmentService.appRoot);
        this.addValidFileRoot(environmentService.extensionsPath);
        this.addValidFileRoot(userDataProfilesService.defaultProfile.globalStorageHome.with({ scheme: network_js_1.Schemas.file }).fsPath);
        this.addValidFileRoot(environmentService.workspaceStorageHome.with({ scheme: network_js_1.Schemas.file }).fsPath);
        // Handle protocols
        this.handleProtocols();
    }
    handleProtocols() {
        const { defaultSession } = electron_1.session;
        // Register vscode-file:// handler
        defaultSession.protocol.registerFileProtocol(network_js_1.Schemas.vscodeFileResource, (request, callback) => this.handleResourceRequest(request, callback));
        // Block any file:// access
        defaultSession.protocol.interceptFileProtocol(network_js_1.Schemas.file, (request, callback) => this.handleFileRequest(request, callback));
        // Cleanup
        this._register((0, lifecycle_js_1.toDisposable)(() => {
            defaultSession.protocol.unregisterProtocol(network_js_1.Schemas.vscodeFileResource);
            defaultSession.protocol.uninterceptProtocol(network_js_1.Schemas.file);
        }));
    }
    addValidFileRoot(root) {
        // Pass to `normalize` because we later also do the
        // same for all paths to check against.
        const normalizedRoot = (0, path_js_1.normalize)(root);
        if (!this.validRoots.get(normalizedRoot)) {
            this.validRoots.set(normalizedRoot, true);
            return (0, lifecycle_js_1.toDisposable)(() => this.validRoots.delete(normalizedRoot));
        }
        return lifecycle_js_1.Disposable.None;
    }
    //#region file://
    handleFileRequest(request, callback) {
        const uri = uri_js_1.URI.parse(request.url);
        this.logService.error(`Refused to load resource ${uri.fsPath} from ${network_js_1.Schemas.file}: protocol (original URL: ${request.url})`);
        return callback({ error: -3 /* ABORTED */ });
    }
    //#endregion
    //#region vscode-file://
    handleResourceRequest(request, callback) {
        const path = this.requestToNormalizedFilePath(request);
        const pathBasename = (0, path_js_1.basename)(path);
        let headers;
        if (this.environmentService.crossOriginIsolated) {
            if (pathBasename === 'workbench.html' || pathBasename === 'workbench-dev.html') {
                headers = network_js_1.COI.CoopAndCoep;
            }
            else {
                headers = network_js_1.COI.getHeadersFromQuery(request.url);
            }
        }
        // In OSS, evict resources from the memory cache in the renderer process
        // Refs https://github.com/microsoft/vscode/issues/148541#issuecomment-2670891511
        if (!this.environmentService.isBuilt) {
            headers = {
                ...headers,
                ...network_js_1.CacheControlheaders
            };
        }
        // Document-policy header is needed for collecting
        // JavaScript callstacks via https://www.electronjs.org/docs/latest/api/web-frame-main#framecollectjavascriptcallstack-experimental
        // until https://github.com/electron/electron/issues/45356 is resolved.
        if (pathBasename === 'workbench.html' || pathBasename === 'workbench-dev.html') {
            headers = {
                ...headers,
                ...network_js_1.DocumentPolicyheaders
            };
        }
        // first check by validRoots
        if (this.validRoots.findSubstr(path)) {
            return callback({ path, headers });
        }
        // then check by validExtensions
        if (this.validExtensions.has((0, path_js_1.extname)(path).toLowerCase())) {
            return callback({ path, headers });
        }
        // finally block to load the resource
        this.logService.error(`${network_js_1.Schemas.vscodeFileResource}: Refused to load resource ${path} from ${network_js_1.Schemas.vscodeFileResource}: protocol (original URL: ${request.url})`);
        return callback({ error: -3 /* ABORTED */ });
    }
    requestToNormalizedFilePath(request) {
        // 1.) Use `URI.parse()` util from us to convert the raw
        //     URL into our URI.
        const requestUri = uri_js_1.URI.parse(request.url);
        // 2.) Use `FileAccess.asFileUri` to convert back from a
        //     `vscode-file:` URI to a `file:` URI.
        const unnormalizedFileUri = network_js_1.FileAccess.uriToFileUri(requestUri);
        // 3.) Strip anything from the URI that could result in
        //     relative paths (such as "..") by using `normalize`
        return (0, path_js_1.normalize)(unnormalizedFileUri.fsPath);
    }
    //#endregion
    //#region IPC Object URLs
    createIPCObjectUrl() {
        let obj = undefined;
        // Create unique URI
        const resource = uri_js_1.URI.from({
            scheme: 'vscode', // used for all our IPC communication (vscode:<channel>)
            path: (0, uuid_js_1.generateUuid)()
        });
        // Install IPC handler
        const channel = resource.toString();
        const handler = async () => obj;
        ipcMain_js_1.validatedIpcMain.handle(channel, handler);
        this.logService.trace(`IPC Object URL: Registered new channel ${channel}.`);
        return {
            resource,
            update: updatedObj => obj = updatedObj,
            dispose: () => {
                this.logService.trace(`IPC Object URL: Removed channel ${channel}.`);
                ipcMain_js_1.validatedIpcMain.removeHandler(channel);
            }
        };
    }
}
exports.ProtocolMainService = ProtocolMainService;
