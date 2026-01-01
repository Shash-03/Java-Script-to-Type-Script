"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.EditSessionsFileSystemProvider = void 0;
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const event_js_1 = require("../../../../base/common/event.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const editSessions_js_1 = require("../common/editSessions.js");
const errors_js_1 = require("../../../../base/common/errors.js");
class EditSessionsFileSystemProvider {
    constructor(editSessionsStorageService) {
        this.editSessionsStorageService = editSessionsStorageService;
        this.capabilities = files_js_1.FileSystemProviderCapabilities.Readonly + files_js_1.FileSystemProviderCapabilities.FileReadWrite;
        //#region Unsupported file operations
        this.onDidChangeCapabilities = event_js_1.Event.None;
        this.onDidChangeFile = event_js_1.Event.None;
    }
    async readFile(resource) {
        const match = /(?<ref>[^/]+)\/(?<folderName>[^/]+)\/(?<filePath>.*)/.exec(resource.path.substring(1));
        if (!match?.groups) {
            throw files_js_1.FileSystemProviderErrorCode.FileNotFound;
        }
        const { ref, folderName, filePath } = match.groups;
        const data = await this.editSessionsStorageService.read('editSessions', ref);
        if (!data) {
            throw files_js_1.FileSystemProviderErrorCode.FileNotFound;
        }
        const content = JSON.parse(data.content);
        const change = content.folders.find((f) => f.name === folderName)?.workingChanges.find((change) => change.relativeFilePath === filePath);
        if (!change || change.type === editSessions_js_1.ChangeType.Deletion) {
            throw files_js_1.FileSystemProviderErrorCode.FileNotFound;
        }
        return (0, editSessions_js_1.decodeEditSessionFileContent)(content.version, change.contents).buffer;
    }
    async stat(resource) {
        const content = await this.readFile(resource);
        const currentTime = Date.now();
        return {
            type: files_js_1.FileType.File,
            permissions: files_js_1.FilePermission.Readonly,
            mtime: currentTime,
            ctime: currentTime,
            size: content.byteLength
        };
    }
    watch(resource, opts) { return lifecycle_js_1.Disposable.None; }
    async mkdir(resource) { }
    async readdir(resource) { return []; }
    async rename(from, to, opts) { }
    async delete(resource, opts) { }
    async writeFile() {
        throw new errors_js_1.NotSupportedError();
    }
}
exports.EditSessionsFileSystemProvider = EditSessionsFileSystemProvider;
EditSessionsFileSystemProvider.SCHEMA = editSessions_js_1.EDIT_SESSIONS_SCHEME;
