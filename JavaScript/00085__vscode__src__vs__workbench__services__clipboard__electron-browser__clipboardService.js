"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.NativeClipboardService = void 0;
const clipboardService_js_1 = require("../../../../platform/clipboard/common/clipboardService.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const platform_js_1 = require("../../../../base/common/platform.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
class NativeClipboardService {
    constructor(nativeHostService, logService) {
        this.nativeHostService = nativeHostService;
        this.logService = logService;
    }
    async triggerPaste(targetWindowId) {
        this.logService.trace('NativeClipboardService#triggerPaste called');
        return this.nativeHostService.triggerPaste({ targetWindowId });
    }
    async readImage() {
        return this.nativeHostService.readImage();
    }
    async writeText(text, type) {
        this.logService.trace('NativeClipboardService#writeText called with type:', type, ' with text.length:', text.length);
        return this.nativeHostService.writeClipboardText(text, type);
    }
    async readText(type) {
        this.logService.trace('NativeClipboardService#readText called with type:', type);
        return this.nativeHostService.readClipboardText(type);
    }
    async readFindText() {
        if (platform_js_1.isMacintosh) {
            return this.nativeHostService.readClipboardFindText();
        }
        return '';
    }
    async writeFindText(text) {
        if (platform_js_1.isMacintosh) {
            return this.nativeHostService.writeClipboardFindText(text);
        }
    }
    async writeResources(resources) {
        if (resources.length) {
            return this.nativeHostService.writeClipboardBuffer(NativeClipboardService.FILE_FORMAT, this.resourcesToBuffer(resources));
        }
    }
    async readResources() {
        return this.bufferToResources(await this.nativeHostService.readClipboardBuffer(NativeClipboardService.FILE_FORMAT));
    }
    async hasResources() {
        return this.nativeHostService.hasClipboard(NativeClipboardService.FILE_FORMAT);
    }
    resourcesToBuffer(resources) {
        return buffer_js_1.VSBuffer.fromString(resources.map(r => r.toString()).join('\n'));
    }
    bufferToResources(buffer) {
        if (!buffer) {
            return [];
        }
        const bufferValue = buffer.toString();
        if (!bufferValue) {
            return [];
        }
        try {
            return bufferValue.split('\n').map(f => uri_js_1.URI.parse(f));
        }
        catch (error) {
            return []; // do not trust clipboard data
        }
    }
}
exports.NativeClipboardService = NativeClipboardService;
NativeClipboardService.FILE_FORMAT = 'code/file-list'; // Clipboard format for files
(0, extensions_js_1.registerSingleton)(clipboardService_js_1.IClipboardService, NativeClipboardService, extensions_js_1.InstantiationType.Delayed);
