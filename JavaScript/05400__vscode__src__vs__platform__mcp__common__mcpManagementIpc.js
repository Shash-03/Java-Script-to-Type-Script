"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpManagementChannelClient = exports.McpManagementChannel = void 0;
const event_js_1 = require("../../../base/common/event.js");
const objects_js_1 = require("../../../base/common/objects.js");
const uri_js_1 = require("../../../base/common/uri.js");
const uriIpc_js_1 = require("../../../base/common/uriIpc.js");
const mcpManagementService_js_1 = require("./mcpManagementService.js");
function transformIncomingURI(uri, transformer) {
    return uri ? uri_js_1.URI.revive(transformer ? transformer.transformIncoming(uri) : uri) : undefined;
}
function transformIncomingServer(mcpServer, transformer) {
    transformer = transformer ? transformer : uriIpc_js_1.DefaultURITransformer;
    const manifest = mcpServer.manifest;
    const transformed = (0, uriIpc_js_1.transformAndReviveIncomingURIs)({ ...mcpServer, ...{ manifest: undefined } }, transformer);
    return { ...transformed, ...{ manifest } };
}
function transformIncomingOptions(options, transformer) {
    return options?.mcpResource ? (0, uriIpc_js_1.transformAndReviveIncomingURIs)(options, transformer ?? uriIpc_js_1.DefaultURITransformer) : options;
}
function transformOutgoingExtension(extension, transformer) {
    return transformer ? (0, objects_js_1.cloneAndChange)(extension, value => value instanceof uri_js_1.URI ? transformer.transformOutgoingURI(value) : undefined) : extension;
}
function transformOutgoingURI(uri, transformer) {
    return transformer ? transformer.transformOutgoingURI(uri) : uri;
}
class McpManagementChannel {
    constructor(service, getUriTransformer) {
        this.service = service;
        this.getUriTransformer = getUriTransformer;
        this.onInstallMcpServer = event_js_1.Event.buffer(service.onInstallMcpServer, true);
        this.onDidInstallMcpServers = event_js_1.Event.buffer(service.onDidInstallMcpServers, true);
        this.onDidUpdateMcpServers = event_js_1.Event.buffer(service.onDidUpdateMcpServers, true);
        this.onUninstallMcpServer = event_js_1.Event.buffer(service.onUninstallMcpServer, true);
        this.onDidUninstallMcpServer = event_js_1.Event.buffer(service.onDidUninstallMcpServer, true);
    }
    listen(context, event) {
        const uriTransformer = this.getUriTransformer(context);
        switch (event) {
            case 'onInstallMcpServer': {
                return event_js_1.Event.map(this.onInstallMcpServer, event => {
                    return { ...event, mcpResource: transformOutgoingURI(event.mcpResource, uriTransformer) };
                });
            }
            case 'onDidInstallMcpServers': {
                return event_js_1.Event.map(this.onDidInstallMcpServers, results => results.map(i => ({
                    ...i,
                    local: i.local ? transformOutgoingExtension(i.local, uriTransformer) : i.local,
                    mcpResource: transformOutgoingURI(i.mcpResource, uriTransformer)
                })));
            }
            case 'onDidUpdateMcpServers': {
                return event_js_1.Event.map(this.onDidUpdateMcpServers, results => results.map(i => ({
                    ...i,
                    local: i.local ? transformOutgoingExtension(i.local, uriTransformer) : i.local,
                    mcpResource: transformOutgoingURI(i.mcpResource, uriTransformer)
                })));
            }
            case 'onUninstallMcpServer': {
                return event_js_1.Event.map(this.onUninstallMcpServer, event => {
                    return { ...event, mcpResource: transformOutgoingURI(event.mcpResource, uriTransformer) };
                });
            }
            case 'onDidUninstallMcpServer': {
                return event_js_1.Event.map(this.onDidUninstallMcpServer, event => {
                    return { ...event, mcpResource: transformOutgoingURI(event.mcpResource, uriTransformer) };
                });
            }
        }
        throw new Error('Invalid listen');
    }
    async call(context, command, args) {
        const uriTransformer = this.getUriTransformer(context);
        const argsArray = Array.isArray(args) ? args : [];
        switch (command) {
            case 'getInstalled': {
                const mcpServers = await this.service.getInstalled(transformIncomingURI(argsArray[0], uriTransformer));
                return mcpServers.map(e => transformOutgoingExtension(e, uriTransformer));
            }
            case 'install': {
                return this.service.install(argsArray[0], transformIncomingOptions(argsArray[1], uriTransformer));
            }
            case 'installFromGallery': {
                return this.service.installFromGallery(argsArray[0], transformIncomingOptions(argsArray[1], uriTransformer));
            }
            case 'uninstall': {
                return this.service.uninstall(transformIncomingServer(argsArray[0], uriTransformer), transformIncomingOptions(argsArray[1], uriTransformer));
            }
            case 'updateMetadata': {
                return this.service.updateMetadata(transformIncomingServer(argsArray[0], uriTransformer), argsArray[1], transformIncomingURI(argsArray[2], uriTransformer));
            }
        }
        throw new Error('Invalid call');
    }
}
exports.McpManagementChannel = McpManagementChannel;
class McpManagementChannelClient extends mcpManagementService_js_1.AbstractMcpManagementService {
    get onInstallMcpServer() { return this._onInstallMcpServer.event; }
    get onDidInstallMcpServers() { return this._onDidInstallMcpServers.event; }
    get onUninstallMcpServer() { return this._onUninstallMcpServer.event; }
    get onDidUninstallMcpServer() { return this._onDidUninstallMcpServer.event; }
    get onDidUpdateMcpServers() { return this._onDidUpdateMcpServers.event; }
    constructor(channel, allowedMcpServersService, logService) {
        super(allowedMcpServersService, logService);
        this.channel = channel;
        this._onInstallMcpServer = this._register(new event_js_1.Emitter());
        this._onDidInstallMcpServers = this._register(new event_js_1.Emitter());
        this._onUninstallMcpServer = this._register(new event_js_1.Emitter());
        this._onDidUninstallMcpServer = this._register(new event_js_1.Emitter());
        this._onDidUpdateMcpServers = this._register(new event_js_1.Emitter());
        this._register(this.channel.listen('onInstallMcpServer')(e => this._onInstallMcpServer.fire(({ ...e, mcpResource: transformIncomingURI(e.mcpResource, null) }))));
        this._register(this.channel.listen('onDidInstallMcpServers')(results => this._onDidInstallMcpServers.fire(results.map(e => ({ ...e, local: e.local ? transformIncomingServer(e.local, null) : e.local, mcpResource: transformIncomingURI(e.mcpResource, null) })))));
        this._register(this.channel.listen('onDidUpdateMcpServers')(results => this._onDidUpdateMcpServers.fire(results.map(e => ({ ...e, local: e.local ? transformIncomingServer(e.local, null) : e.local, mcpResource: transformIncomingURI(e.mcpResource, null) })))));
        this._register(this.channel.listen('onUninstallMcpServer')(e => this._onUninstallMcpServer.fire(({ ...e, mcpResource: transformIncomingURI(e.mcpResource, null) }))));
        this._register(this.channel.listen('onDidUninstallMcpServer')(e => this._onDidUninstallMcpServer.fire(({ ...e, mcpResource: transformIncomingURI(e.mcpResource, null) }))));
    }
    install(server, options) {
        return Promise.resolve(this.channel.call('install', [server, options])).then(local => transformIncomingServer(local, null));
    }
    installFromGallery(extension, installOptions) {
        return Promise.resolve(this.channel.call('installFromGallery', [extension, installOptions])).then(local => transformIncomingServer(local, null));
    }
    uninstall(extension, options) {
        return Promise.resolve(this.channel.call('uninstall', [extension, options]));
    }
    getInstalled(mcpResource) {
        return Promise.resolve(this.channel.call('getInstalled', [mcpResource]))
            .then(servers => servers.map(server => transformIncomingServer(server, null)));
    }
    updateMetadata(local, gallery, mcpResource) {
        return Promise.resolve(this.channel.call('updateMetadata', [local, gallery, mcpResource])).then(local => transformIncomingServer(local, null));
    }
}
exports.McpManagementChannelClient = McpManagementChannelClient;
