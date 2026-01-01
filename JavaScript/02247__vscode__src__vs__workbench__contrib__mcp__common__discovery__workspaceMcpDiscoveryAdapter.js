"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.CursorWorkspaceMcpDiscoveryAdapter = void 0;
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const observable_js_1 = require("../../../../../base/common/observable.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const uri_js_1 = require("../../../../../base/common/uri.js");
const configuration_js_1 = require("../../../../../platform/configuration/common/configuration.js");
const storage_js_1 = require("../../../../../platform/storage/common/storage.js");
const mcpConfiguration_js_1 = require("../mcpConfiguration.js");
const mcpTypes_js_1 = require("../mcpTypes.js");
const nativeMcpDiscoveryAbstract_js_1 = require("./nativeMcpDiscoveryAbstract.js");
const nativeMcpDiscoveryAdapters_js_1 = require("./nativeMcpDiscoveryAdapters.js");
class CursorWorkspaceMcpDiscoveryAdapter extends nativeMcpDiscoveryAbstract_js_1.FilesystemMcpDiscovery {
    constructor(fileService, _workspaceContextService, mcpRegistry, configurationService, _remoteAgentService) {
        super(configurationService, fileService, mcpRegistry);
        this._workspaceContextService = _workspaceContextService;
        this._remoteAgentService = _remoteAgentService;
        this._collections = this._register(new lifecycle_js_1.DisposableMap());
    }
    start() {
        this._register(this._workspaceContextService.onDidChangeWorkspaceFolders(e => {
            for (const removed of e.removed) {
                this._collections.deleteAndDispose(removed.uri.toString());
            }
            for (const added of e.added) {
                this.watchFolder(added);
            }
        }));
        for (const folder of this._workspaceContextService.getWorkspace().folders) {
            this.watchFolder(folder);
        }
    }
    watchFolder(folder) {
        const configFile = (0, resources_js_1.joinPath)(folder.uri, '.cursor', 'mcp.json');
        const collection = {
            id: `cursor-workspace.${folder.index}`,
            label: `${folder.name}/.cursor/mcp.json`,
            remoteAuthority: this._remoteAgentService.getConnection()?.remoteAuthority || null,
            scope: storage_js_1.StorageScope.WORKSPACE,
            trustBehavior: mcpTypes_js_1.McpServerTrust.Kind.TrustedOnNonce,
            serverDefinitions: (0, observable_js_1.observableValue)(this, []),
            configTarget: configuration_js_1.ConfigurationTarget.WORKSPACE_FOLDER,
            presentation: {
                origin: configFile,
                order: mcpTypes_js_1.McpCollectionSortOrder.WorkspaceFolder + 1,
            },
        };
        this._collections.set(folder.uri.toString(), this.watchFile(uri_js_1.URI.joinPath(folder.uri, '.cursor', 'mcp.json'), collection, mcpConfiguration_js_1.DiscoverySource.CursorWorkspace, async (contents) => {
            const defs = await (0, nativeMcpDiscoveryAdapters_js_1.claudeConfigToServerDefinition)(collection.id, contents, folder.uri);
            defs?.forEach(d => d.roots = [folder.uri]);
            return defs;
        }));
    }
}
exports.CursorWorkspaceMcpDiscoveryAdapter = CursorWorkspaceMcpDiscoveryAdapter;
