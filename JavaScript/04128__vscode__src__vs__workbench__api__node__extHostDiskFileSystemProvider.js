"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExtHostDiskFileSystemProvider = void 0;
const network_js_1 = require("../../../base/common/network.js");
const diskFileSystemProvider_js_1 = require("../../../platform/files/node/diskFileSystemProvider.js");
const files_js_1 = require("../../../platform/files/common/files.js");
const platform_js_1 = require("../../../base/common/platform.js");
class ExtHostDiskFileSystemProvider {
    constructor(extHostConsumerFileSystem, logService) {
        // Register disk file system provider so that certain
        // file operations can execute fast within the extension
        // host without roundtripping.
        extHostConsumerFileSystem.addFileSystemProvider(network_js_1.Schemas.file, new DiskFileSystemProviderAdapter(logService), { isCaseSensitive: platform_js_1.isLinux });
    }
}
exports.ExtHostDiskFileSystemProvider = ExtHostDiskFileSystemProvider;
class DiskFileSystemProviderAdapter {
    constructor(logService) {
        this.impl = new diskFileSystemProvider_js_1.DiskFileSystemProvider(logService);
    }
    async stat(uri) {
        const stat = await this.impl.stat(uri);
        return {
            type: stat.type,
            ctime: stat.ctime,
            mtime: stat.mtime,
            size: stat.size,
            permissions: stat.permissions === files_js_1.FilePermission.Readonly ? 1 : undefined
        };
    }
    readDirectory(uri) {
        return this.impl.readdir(uri);
    }
    createDirectory(uri) {
        return this.impl.mkdir(uri);
    }
    readFile(uri) {
        return this.impl.readFile(uri);
    }
    writeFile(uri, content, options) {
        return this.impl.writeFile(uri, content, { ...options, unlock: false, atomic: false });
    }
    delete(uri, options) {
        return this.impl.delete(uri, { ...options, useTrash: false, atomic: false });
    }
    rename(oldUri, newUri, options) {
        return this.impl.rename(oldUri, newUri, options);
    }
    copy(source, destination, options) {
        return this.impl.copy(source, destination, options);
    }
    // --- Not Implemented ---
    get onDidChangeFile() { throw new Error('Method not implemented.'); }
    watch(uri, options) { throw new Error('Method not implemented.'); }
}
