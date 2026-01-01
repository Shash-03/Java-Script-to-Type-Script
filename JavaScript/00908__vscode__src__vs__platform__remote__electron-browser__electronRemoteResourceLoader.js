"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRemoteResourceLoader = void 0;
const buffer_js_1 = require("../../../base/common/buffer.js");
const lifecycle_js_1 = require("../../../base/common/lifecycle.js");
const mime_js_1 = require("../../../base/common/mime.js");
const network_js_1 = require("../../../base/common/network.js");
const uri_js_1 = require("../../../base/common/uri.js");
const files_js_1 = require("../../files/common/files.js");
const electronRemoteResources_js_1 = require("../common/electronRemoteResources.js");
class ElectronRemoteResourceLoader extends lifecycle_js_1.Disposable {
    constructor(windowId, mainProcessService, fileService) {
        super();
        this.windowId = windowId;
        this.fileService = fileService;
        const channel = {
            listen(_, event) {
                throw new Error(`Event not found: ${event}`);
            },
            call: (_, command, arg) => {
                switch (command) {
                    case electronRemoteResources_js_1.NODE_REMOTE_RESOURCE_IPC_METHOD_NAME: return this.doRequest(uri_js_1.URI.revive(arg[0]));
                }
                throw new Error(`Call not found: ${command}`);
            }
        };
        mainProcessService.registerChannel(electronRemoteResources_js_1.NODE_REMOTE_RESOURCE_CHANNEL_NAME, channel);
    }
    async doRequest(uri) {
        let content;
        try {
            const params = new URLSearchParams(uri.query);
            const actual = uri.with({
                scheme: params.get('scheme'),
                authority: params.get('authority'),
                query: '',
            });
            content = await this.fileService.readFile(actual);
        }
        catch (e) {
            const str = (0, buffer_js_1.encodeBase64)(buffer_js_1.VSBuffer.fromString(e.message));
            if (e instanceof files_js_1.FileOperationError && e.fileOperationResult === files_js_1.FileOperationResult.FILE_NOT_FOUND) {
                return { statusCode: 404, body: str };
            }
            else {
                return { statusCode: 500, body: str };
            }
        }
        const mimeType = uri.path && (0, mime_js_1.getMediaOrTextMime)(uri.path);
        return { statusCode: 200, body: (0, buffer_js_1.encodeBase64)(content.value), mimeType };
    }
    getResourceUriProvider() {
        return (uri) => uri.with({
            scheme: network_js_1.Schemas.vscodeManagedRemoteResource,
            authority: `window:${this.windowId}`,
            query: new URLSearchParams({ authority: uri.authority, scheme: uri.scheme }).toString(),
        });
    }
}
exports.ElectronRemoteResourceLoader = ElectronRemoteResourceLoader;
