"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatAttachmentModel = void 0;
const uri_js_1 = require("../../../../../base/common/uri.js");
const event_js_1 = require("../../../../../base/common/event.js");
const resources_js_1 = require("../../../../../base/common/resources.js");
const lifecycle_js_1 = require("../../../../../base/common/lifecycle.js");
const chatVariableEntries_js_1 = require("../../common/attachments/chatVariableEntries.js");
const files_js_1 = require("../../../../../platform/files/common/files.js");
const network_js_1 = require("../../../../../base/common/network.js");
const cancellation_js_1 = require("../../../../../base/common/cancellation.js");
const objects_js_1 = require("../../../../../base/common/objects.js");
const iterator_js_1 = require("../../../../../base/common/iterator.js");
class ChatAttachmentModel extends lifecycle_js_1.Disposable {
    constructor(fileService, webContentExtractorService, chatAttachmentResolveService) {
        super();
        this.fileService = fileService;
        this.webContentExtractorService = webContentExtractorService;
        this.chatAttachmentResolveService = chatAttachmentResolveService;
        this._attachments = new Map();
        this._fileWatchers = this._register(new lifecycle_js_1.DisposableMap());
        this._onDidChange = this._register(new event_js_1.Emitter());
        this.onDidChange = this._onDidChange.event;
    }
    get attachments() {
        return Array.from(this._attachments.values());
    }
    get size() {
        return this._attachments.size;
    }
    get fileAttachments() {
        return this.attachments.filter(file => file.kind === 'file' && uri_js_1.URI.isUri(file.value))
            .map(file => file.value);
    }
    getAttachmentIDs() {
        return new Set(this._attachments.keys());
    }
    async addFile(uri, range) {
        if (/\.(png|jpe?g|gif|bmp|webp)$/i.test(uri.path)) {
            const context = await this.asImageVariableEntry(uri);
            if (context) {
                this.addContext(context);
            }
            return;
        }
        else {
            this.addContext(this.asFileVariableEntry(uri, range));
        }
    }
    addFolder(uri) {
        this.addContext({
            kind: 'directory',
            value: uri,
            id: uri.toString(),
            name: (0, resources_js_1.basename)(uri),
        });
    }
    clear(clearStickyAttachments = false) {
        if (clearStickyAttachments) {
            const deleted = Array.from(this._attachments.keys());
            this._attachments.clear();
            this._fileWatchers.clearAndDisposeAll();
            this._onDidChange.fire({ deleted, added: [], updated: [] });
        }
        else {
            const deleted = [];
            const allIds = Array.from(this._attachments.keys());
            for (const id of allIds) {
                const entry = this._attachments.get(id);
                if (entry && !(0, chatVariableEntries_js_1.isPromptFileVariableEntry)(entry)) {
                    this._attachments.delete(id);
                    this._fileWatchers.deleteAndDispose(id);
                    deleted.push(id);
                }
            }
            this._onDidChange.fire({ deleted, added: [], updated: [] });
        }
    }
    addContext(...attachments) {
        attachments = attachments.filter(attachment => !this._attachments.has(attachment.id));
        this.updateContext(iterator_js_1.Iterable.empty(), attachments);
    }
    clearAndSetContext(...attachments) {
        this.updateContext(Array.from(this._attachments.keys()), attachments);
    }
    delete(...variableEntryIds) {
        this.updateContext(variableEntryIds, iterator_js_1.Iterable.empty());
    }
    updateContext(toDelete, upsert) {
        const deleted = [];
        const added = [];
        const updated = [];
        for (const id of toDelete) {
            const item = this._attachments.get(id);
            if (item) {
                this._attachments.delete(id);
                deleted.push(id);
                this._fileWatchers.deleteAndDispose(id);
            }
        }
        for (const item of upsert) {
            const oldItem = this._attachments.get(item.id);
            if (!oldItem) {
                this._attachments.set(item.id, item);
                added.push(item);
                this._watchAttachment(item);
            }
            else if (!(0, objects_js_1.equals)(oldItem, item)) {
                this._fileWatchers.deleteAndDispose(item.id);
                this._attachments.set(item.id, item);
                updated.push(item);
                this._watchAttachment(item);
            }
        }
        if (deleted.length > 0 || added.length > 0 || updated.length > 0) {
            this._onDidChange.fire({ deleted, added, updated });
        }
    }
    _watchAttachment(attachment) {
        const uri = chatVariableEntries_js_1.IChatRequestVariableEntry.toUri(attachment);
        if (!uri || uri.scheme !== network_js_1.Schemas.file) {
            return;
        }
        const watcher = this.fileService.createWatcher(uri, { recursive: false, excludes: [] });
        const onDidChangeListener = watcher.onDidChange(e => {
            if (e.contains(uri, files_js_1.FileChangeType.DELETED)) {
                this.updateContext([attachment.id], iterator_js_1.Iterable.empty());
            }
        });
        this._fileWatchers.set(attachment.id, (0, lifecycle_js_1.combinedDisposable)(onDidChangeListener, watcher));
    }
    // ---- create utils
    asFileVariableEntry(uri, range) {
        return {
            kind: 'file',
            value: range ? { uri, range } : uri,
            id: uri.toString() + (range?.toString() ?? ''),
            name: (0, resources_js_1.basename)(uri),
        };
    }
    // Gets an image variable for a given URI, which may be a file or a web URL
    async asImageVariableEntry(uri) {
        if (uri.scheme === network_js_1.Schemas.file && await this.fileService.canHandleResource(uri)) {
            return await this.chatAttachmentResolveService.resolveImageEditorAttachContext(uri);
        }
        else if (uri.scheme === network_js_1.Schemas.http || uri.scheme === network_js_1.Schemas.https) {
            const extractedImages = await this.webContentExtractorService.readImage(uri, cancellation_js_1.CancellationToken.None);
            if (extractedImages) {
                return await this.chatAttachmentResolveService.resolveImageEditorAttachContext(uri, extractedImages);
            }
        }
        return undefined;
    }
}
exports.ChatAttachmentModel = ChatAttachmentModel;
