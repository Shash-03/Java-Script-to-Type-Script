"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowserRequestService = void 0;
const requestIpc_js_1 = require("../../../../platform/request/common/requestIpc.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const request_js_1 = require("../../../../platform/request/common/request.js");
const requestImpl_js_1 = require("../../../../base/parts/request/common/requestImpl.js");
const nls_js_1 = require("../../../../nls.js");
const logService_js_1 = require("../../../../platform/log/common/logService.js");
const logConstants_js_1 = require("../../log/common/logConstants.js");
class BrowserRequestService extends request_js_1.AbstractRequestService {
    constructor(remoteAgentService, configurationService, loggerService) {
        const logger = loggerService.createLogger(`network`, { name: (0, nls_js_1.localize)('network', "Network"), group: logConstants_js_1.windowLogGroup });
        const logService = new logService_js_1.LogService(logger);
        super(logService);
        this.remoteAgentService = remoteAgentService;
        this.configurationService = configurationService;
        this._register(logger);
        this._register(logService);
    }
    async request(options, token) {
        try {
            if (!options.proxyAuthorization) {
                options.proxyAuthorization = this.configurationService.inspect('http.proxyAuthorization').userLocalValue;
            }
            const context = await this.logAndRequest(options, () => (0, requestImpl_js_1.request)(options, token, () => navigator.onLine));
            const connection = this.remoteAgentService.getConnection();
            if (connection && context.res.statusCode === 405) {
                return this._makeRemoteRequest(connection, options, token);
            }
            return context;
        }
        catch (error) {
            const connection = this.remoteAgentService.getConnection();
            if (connection) {
                return this._makeRemoteRequest(connection, options, token);
            }
            throw error;
        }
    }
    async resolveProxy(url) {
        return undefined; // not implemented in the web
    }
    async lookupAuthorization(authInfo) {
        return undefined; // not implemented in the web
    }
    async lookupKerberosAuthorization(url) {
        return undefined; // not implemented in the web
    }
    async loadCertificates() {
        return []; // not implemented in the web
    }
    _makeRemoteRequest(connection, options, token) {
        return connection.withChannel('request', channel => new requestIpc_js_1.RequestChannelClient(channel).request(options, token));
    }
}
exports.BrowserRequestService = BrowserRequestService;
// --- Internal commands to help authentication for extensions
commands_js_1.CommandsRegistry.registerCommand('_workbench.fetchJSON', async function (accessor, url, method) {
    const result = await fetch(url, { method, headers: { Accept: 'application/json' } });
    if (result.ok) {
        return result.json();
    }
    else {
        throw new Error(result.statusText);
    }
});
