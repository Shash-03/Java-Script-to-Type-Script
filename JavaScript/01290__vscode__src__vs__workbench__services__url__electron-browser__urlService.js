"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelayURLService = void 0;
const url_js_1 = require("../../../../platform/url/common/url.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const urlIpc_js_1 = require("../../../../platform/url/common/urlIpc.js");
const network_js_1 = require("../../../../base/common/network.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const ipc_js_1 = require("../../../../base/parts/ipc/common/ipc.js");
const native_js_1 = require("../../../../platform/native/common/native.js");
const urlService_js_1 = require("../../../../platform/url/common/urlService.js");
class RelayURLService extends urlService_js_1.NativeURLService {
    constructor(mainProcessService, openerService, nativeHostService, productService, logService) {
        super(productService);
        this.nativeHostService = nativeHostService;
        this.logService = logService;
        this.urlService = ipc_js_1.ProxyChannel.toService(mainProcessService.getChannel('url'));
        mainProcessService.registerChannel('urlHandler', new urlIpc_js_1.URLHandlerChannel(this));
        openerService.registerOpener(this);
    }
    create(options) {
        const uri = super.create(options);
        let query = uri.query;
        if (!query) {
            query = `windowId=${encodeURIComponent(this.nativeHostService.windowId)}`;
        }
        else {
            query += `&windowId=${encodeURIComponent(this.nativeHostService.windowId)}`;
        }
        return uri.with({ query });
    }
    async open(resource, options) {
        if (!(0, network_js_1.matchesScheme)(resource, this.productService.urlProtocol)) {
            return false;
        }
        if (typeof resource === 'string') {
            resource = uri_js_1.URI.parse(resource);
        }
        return await this.urlService.open(resource, options);
    }
    async handleURL(uri, options) {
        const result = await super.open(uri, options);
        if (result) {
            this.logService.trace('URLService#handleURL(): handled', uri.toString(true));
            await this.nativeHostService.focusWindow({ mode: native_js_1.FocusMode.Force /* Application may not be active */, targetWindowId: this.nativeHostService.windowId });
        }
        else {
            this.logService.trace('URLService#handleURL(): not handled', uri.toString(true));
        }
        return result;
    }
}
exports.RelayURLService = RelayURLService;
(0, extensions_js_1.registerSingleton)(url_js_1.IURLService, RelayURLService, extensions_js_1.InstantiationType.Eager);
