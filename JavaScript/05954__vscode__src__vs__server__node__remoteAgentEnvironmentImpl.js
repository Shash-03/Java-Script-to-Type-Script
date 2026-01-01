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
exports.RemoteAgentEnvironmentChannel = void 0;
const platform = __importStar(require("../../base/common/platform.js"));
const performance = __importStar(require("../../base/common/performance.js"));
const uri_js_1 = require("../../base/common/uri.js");
const uriTransformer_js_1 = require("../../base/common/uriTransformer.js");
const uriIpc_js_1 = require("../../base/common/uriIpc.js");
const ps_js_1 = require("../../base/node/ps.js");
const diagnosticsService_js_1 = require("../../platform/diagnostics/node/diagnosticsService.js");
const path_js_1 = require("../../base/common/path.js");
const serverConnectionToken_js_1 = require("./serverConnectionToken.js");
const resources_js_1 = require("../../base/common/resources.js");
class RemoteAgentEnvironmentChannel {
    constructor(_connectionToken, _environmentService, _userDataProfilesService, _extensionHostStatusService, _logService) {
        this._connectionToken = _connectionToken;
        this._environmentService = _environmentService;
        this._userDataProfilesService = _userDataProfilesService;
        this._extensionHostStatusService = _extensionHostStatusService;
        this._logService = _logService;
    }
    async call(_, command, arg) {
        switch (command) {
            case 'getEnvironmentData': {
                const args = arg;
                const uriTransformer = (0, uriTransformer_js_1.createURITransformer)(args.remoteAuthority);
                let environmentData = await this._getEnvironmentData(args.profile);
                environmentData = (0, uriIpc_js_1.transformOutgoingURIs)(environmentData, uriTransformer);
                return environmentData;
            }
            case 'getExtensionHostExitInfo': {
                const args = arg;
                return this._extensionHostStatusService.getExitInfo(args.reconnectionToken);
            }
            case 'getDiagnosticInfo': {
                const options = arg;
                const diagnosticInfo = {
                    machineInfo: (0, diagnosticsService_js_1.getMachineInfo)()
                };
                const processesPromise = options.includeProcesses ? (0, ps_js_1.listProcesses)(process.pid) : Promise.resolve();
                let workspaceMetadataPromises = [];
                const workspaceMetadata = {};
                if (options.folders) {
                    // only incoming paths are transformed, so remote authority is unneeded.
                    const uriTransformer = (0, uriTransformer_js_1.createURITransformer)('');
                    const folderPaths = options.folders
                        .map(folder => uri_js_1.URI.revive(uriTransformer.transformIncoming(folder)))
                        .filter(uri => uri.scheme === 'file');
                    workspaceMetadataPromises = folderPaths.map(folder => {
                        return (0, diagnosticsService_js_1.collectWorkspaceStats)(folder.fsPath, ['node_modules', '.git'])
                            .then(stats => {
                            workspaceMetadata[(0, path_js_1.basename)(folder.fsPath)] = stats;
                        });
                    });
                }
                return Promise.all([processesPromise, ...workspaceMetadataPromises]).then(([processes, _]) => {
                    diagnosticInfo.processes = processes || undefined;
                    diagnosticInfo.workspaceMetadata = options.folders ? workspaceMetadata : undefined;
                    return diagnosticInfo;
                });
            }
        }
        throw new Error(`IPC Command ${command} not found`);
    }
    listen(_, event, arg) {
        throw new Error('Not supported');
    }
    async _getEnvironmentData(profile) {
        if (profile && !this._userDataProfilesService.profiles.some(p => p.id === profile)) {
            await this._userDataProfilesService.createProfile(profile, profile);
        }
        let isUnsupportedGlibc = false;
        if (process.platform === 'linux') {
            const glibcVersion = process.glibcVersion;
            const minorVersion = glibcVersion ? parseInt(glibcVersion.split('.')[1]) : 28;
            isUnsupportedGlibc = (minorVersion <= 27) || !!process.env['VSCODE_SERVER_CUSTOM_GLIBC_LINKER'];
        }
        this._logService.trace(`[reconnection-grace-time] Server sending grace time to client: ${this._environmentService.reconnectionGraceTime}ms (${Math.floor(this._environmentService.reconnectionGraceTime / 1000)}s)`);
        return {
            pid: process.pid,
            connectionToken: (this._connectionToken.type !== serverConnectionToken_js_1.ServerConnectionTokenType.None ? this._connectionToken.value : ''),
            appRoot: uri_js_1.URI.file(this._environmentService.appRoot),
            settingsPath: this._environmentService.machineSettingsResource,
            mcpResource: this._environmentService.mcpResource,
            logsPath: this._environmentService.logsHome,
            extensionHostLogsPath: (0, resources_js_1.joinPath)(this._environmentService.logsHome, `exthost${RemoteAgentEnvironmentChannel._namePool++}`),
            globalStorageHome: this._userDataProfilesService.defaultProfile.globalStorageHome,
            workspaceStorageHome: this._environmentService.workspaceStorageHome,
            localHistoryHome: this._environmentService.localHistoryHome,
            userHome: this._environmentService.userHome,
            os: platform.OS,
            arch: process.arch,
            marks: performance.getMarks(),
            useHostProxy: !!this._environmentService.args['use-host-proxy'],
            profiles: {
                home: this._userDataProfilesService.profilesHome,
                all: [...this._userDataProfilesService.profiles].map(profile => ({ ...profile }))
            },
            isUnsupportedGlibc,
            reconnectionGraceTime: this._environmentService.reconnectionGraceTime
        };
    }
}
exports.RemoteAgentEnvironmentChannel = RemoteAgentEnvironmentChannel;
RemoteAgentEnvironmentChannel._namePool = 1;
