"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.McpResourceFilesystem = void 0;
const arrays_js_1 = require("../../../../base/common/arrays.js");
const async_js_1 = require("../../../../base/common/async.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const event_js_1 = require("../../../../base/common/event.js");
const lazy_js_1 = require("../../../../base/common/lazy.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const map_js_1 = require("../../../../base/common/map.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const stream_js_1 = require("../../../../base/common/stream.js");
const strings_js_1 = require("../../../../base/common/strings.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const files_js_1 = require("../../../../platform/files/common/files.js");
const mcpServer_js_1 = require("./mcpServer.js");
const mcpTypes_js_1 = require("./mcpTypes.js");
const mcpTypesUtils_js_1 = require("./mcpTypesUtils.js");
const MOMENTARY_CACHE_DURATION = 3000;
class McpResourceFilesystem extends lifecycle_js_1.Disposable {
    get _mcpService() {
        return this._mcpServiceLazy.value;
    }
    constructor(_instantiationService, _fileService, _webContentExtractorService) {
        super();
        this._instantiationService = _instantiationService;
        this._fileService = _fileService;
        this._webContentExtractorService = _webContentExtractorService;
        /** Defer getting the MCP service since this is a BlockRestore and no need to make it unnecessarily. */
        this._mcpServiceLazy = new lazy_js_1.Lazy(() => this._instantiationService.invokeFunction(a => a.get(mcpTypes_js_1.IMcpService)));
        /**
         * For many file operations we re-read the resources quickly (e.g. stat
         * before reading the file) and would prefer to avoid spamming the MCP
         * with multiple reads. This is a very short-duration cache
         * to solve that.
         */
        this._momentaryCache = new map_js_1.ResourceMap();
        this.onDidChangeCapabilities = event_js_1.Event.None;
        this._onDidChangeFile = this._register(new event_js_1.Emitter());
        this.onDidChangeFile = this._onDidChangeFile.event;
        this.capabilities = files_js_1.FileSystemProviderCapabilities.None
            | files_js_1.FileSystemProviderCapabilities.Readonly
            | files_js_1.FileSystemProviderCapabilities.PathCaseSensitive
            | files_js_1.FileSystemProviderCapabilities.FileReadStream
            | files_js_1.FileSystemProviderCapabilities.FileAtomicRead
            | files_js_1.FileSystemProviderCapabilities.FileReadWrite;
        this._register(this._fileService.registerProvider(mcpTypes_js_1.McpResourceURI.scheme, this));
    }
    //#region Filesystem API
    async readFile(resource) {
        return this._readFile(resource);
    }
    readFileStream(resource, opts, token) {
        const stream = (0, stream_js_1.newWriteableStream)(data => buffer_js_1.VSBuffer.concat(data.map(data => buffer_js_1.VSBuffer.wrap(data))).buffer);
        this._readFile(resource, token).then(data => {
            if (opts.position) {
                data = data.slice(opts.position);
            }
            if (opts.length) {
                data = data.slice(0, opts.length);
            }
            stream.end(data);
        }, err => stream.error(err));
        return stream;
    }
    watch(uri, _opts) {
        const { resourceURI, server } = this._decodeURI(uri);
        const cap = server.capabilities.get();
        if (cap !== undefined && !(cap & mcpTypes_js_1.McpCapability.ResourcesSubscribe)) {
            return lifecycle_js_1.Disposable.None;
        }
        server.start();
        const store = new lifecycle_js_1.DisposableStore();
        let watchedOnHandler;
        const watchListener = store.add(new lifecycle_js_1.MutableDisposable());
        const callCts = store.add(new lifecycle_js_1.MutableDisposable());
        store.add((0, observable_js_1.autorun)(reader => {
            const connection = server.connection.read(reader);
            if (!connection) {
                return;
            }
            const handler = connection.handler.read(reader);
            if (!handler || watchedOnHandler === handler) {
                return;
            }
            callCts.value?.dispose(true);
            callCts.value = new cancellation_js_1.CancellationTokenSource();
            watchedOnHandler = handler;
            const token = callCts.value.token;
            handler.subscribe({ uri: resourceURI.toString() }, token).then(() => {
                if (!token.isCancellationRequested) {
                    watchListener.value = handler.onDidUpdateResource(e => {
                        if (equalsUrlPath(e.params.uri, resourceURI)) {
                            this._onDidChangeFile.fire([{ resource: uri, type: files_js_1.FileChangeType.UPDATED }]);
                        }
                    });
                }
            }, err => {
                handler.logger.warn(`Failed to subscribe to resource changes for ${resourceURI}: ${err}`);
                watchedOnHandler = undefined;
            });
        }));
        return store;
    }
    async stat(resource) {
        const { forSameURI, contents } = await this._readURI(resource);
        if (!contents.length) {
            throw (0, files_js_1.createFileSystemProviderError)(`File not found`, files_js_1.FileSystemProviderErrorCode.FileNotFound);
        }
        return {
            ctime: 0,
            mtime: 0,
            size: (0, arrays_js_1.sumBy)(contents, c => contentToBuffer(c).byteLength),
            type: forSameURI.length ? files_js_1.FileType.File : files_js_1.FileType.Directory,
        };
    }
    async readdir(resource) {
        const { forSameURI, contents, resourceURI } = await this._readURI(resource);
        if (forSameURI.length > 0) {
            throw (0, files_js_1.createFileSystemProviderError)(`File is not a directory`, files_js_1.FileSystemProviderErrorCode.FileNotADirectory);
        }
        const resourcePathParts = resourceURI.pathname.split('/');
        const output = new Map();
        for (const content of contents) {
            const contentURI = uri_js_1.URI.parse(content.uri);
            const contentPathParts = contentURI.path.split('/');
            // Skip contents that are not in the same directory
            if (contentPathParts.length <= resourcePathParts.length || !resourcePathParts.every((part, index) => (0, strings_js_1.equalsIgnoreCase)(part, contentPathParts[index]))) {
                continue;
            }
            // nested resource in a directory, just emit a directory to output
            else if (contentPathParts.length > resourcePathParts.length + 1) {
                output.set(contentPathParts[resourcePathParts.length], files_js_1.FileType.Directory);
            }
            else {
                // resource in the same directory, emit the file
                const name = contentPathParts[contentPathParts.length - 1];
                output.set(name, contentToBuffer(content).byteLength > 0 ? files_js_1.FileType.File : files_js_1.FileType.Directory);
            }
        }
        return [...output];
    }
    mkdir(resource) {
        throw (0, files_js_1.createFileSystemProviderError)('write is not supported', files_js_1.FileSystemProviderErrorCode.NoPermissions);
    }
    writeFile(resource, content, opts) {
        throw (0, files_js_1.createFileSystemProviderError)('write is not supported', files_js_1.FileSystemProviderErrorCode.NoPermissions);
    }
    delete(resource, opts) {
        throw (0, files_js_1.createFileSystemProviderError)('delete is not supported', files_js_1.FileSystemProviderErrorCode.NoPermissions);
    }
    rename(from, to, opts) {
        throw (0, files_js_1.createFileSystemProviderError)('rename is not supported', files_js_1.FileSystemProviderErrorCode.NoPermissions);
    }
    //#endregion
    async _readFile(resource, token) {
        const { forSameURI, contents } = await this._readURI(resource);
        // MCP does not distinguish between files and directories, and says that
        // servers should just return multiple when 'reading' a directory.
        if (!forSameURI.length) {
            if (!contents.length) {
                throw (0, files_js_1.createFileSystemProviderError)(`File not found`, files_js_1.FileSystemProviderErrorCode.FileNotFound);
            }
            else {
                throw (0, files_js_1.createFileSystemProviderError)(`File is a directory`, files_js_1.FileSystemProviderErrorCode.FileIsADirectory);
            }
        }
        return contentToBuffer(forSameURI[0]);
    }
    _decodeURI(uri) {
        let definitionId;
        let resourceURL;
        try {
            ({ definitionId, resourceURL } = mcpTypes_js_1.McpResourceURI.toServer(uri));
        }
        catch (e) {
            throw (0, files_js_1.createFileSystemProviderError)(String(e), files_js_1.FileSystemProviderErrorCode.FileNotFound);
        }
        if (resourceURL.pathname.endsWith('/')) {
            resourceURL.pathname = resourceURL.pathname.slice(0, -1);
        }
        const server = this._mcpService.servers.get().find(s => s.definition.id === definitionId);
        if (!server) {
            throw (0, files_js_1.createFileSystemProviderError)(`MCP server ${definitionId} not found`, files_js_1.FileSystemProviderErrorCode.FileNotFound);
        }
        const cap = server.capabilities.get();
        if (cap !== undefined && !(cap & mcpTypes_js_1.McpCapability.Resources)) {
            throw (0, files_js_1.createFileSystemProviderError)(`MCP server ${definitionId} does not support resources`, files_js_1.FileSystemProviderErrorCode.FileNotFound);
        }
        return { definitionId, resourceURI: resourceURL, server };
    }
    async _readURI(uri, token) {
        const cached = this._momentaryCache.get(uri);
        if (cached) {
            cached.pool.add(token || cancellation_js_1.CancellationToken.None);
            return cached.promise;
        }
        const pool = this._store.add(new cancellation_js_1.CancellationTokenPool());
        pool.add(token || cancellation_js_1.CancellationToken.None);
        const promise = this._readURIInner(uri, pool.token);
        this._momentaryCache.set(uri, { pool, promise });
        const disposable = this._store.add((0, async_js_1.disposableTimeout)(() => {
            this._momentaryCache.delete(uri);
            this._store.delete(disposable);
            this._store.delete(pool);
        }, MOMENTARY_CACHE_DURATION));
        return promise;
    }
    async _readURIInner(uri, token) {
        const { resourceURI, server } = this._decodeURI(uri);
        const matchedServer = this._mcpService.servers.get().find(s => s.definition.id === server.definition.id);
        //check for http/https resources and use web content extractor service to fetch the contents.
        if ((0, mcpTypesUtils_js_1.canLoadMcpNetworkResourceDirectly)(resourceURI, matchedServer)) {
            const extractURI = uri_js_1.URI.parse(resourceURI.toString());
            const result = (await this._webContentExtractorService.extract([extractURI], { followRedirects: false })).at(0);
            if (result?.status === 'ok') {
                return {
                    contents: [{ uri: resourceURI.toString(), text: result.result }],
                    resourceURI,
                    forSameURI: [{ uri: resourceURI.toString(), text: result.result }]
                };
            }
        }
        const res = await mcpServer_js_1.McpServer.callOn(server, r => r.readResource({ uri: resourceURI.toString() }, token), token);
        return {
            contents: res.contents,
            resourceURI,
            forSameURI: res.contents.filter(c => equalsUrlPath(c.uri, resourceURI))
        };
    }
}
exports.McpResourceFilesystem = McpResourceFilesystem;
function equalsUrlPath(a, b) {
    // MCP doesn't specify either way, but underlying systems may can be case-sensitive.
    // It's better to treat case-sensitive paths as case-insensitive than vise-versa.
    return (0, strings_js_1.equalsIgnoreCase)(new URL(a).pathname, b.pathname);
}
function contentToBuffer(content) {
    if ('text' in content) {
        return buffer_js_1.VSBuffer.fromString(content.text).buffer;
    }
    else if ('blob' in content) {
        return (0, buffer_js_1.decodeBase64)(content.blob).buffer;
    }
    else {
        throw (0, files_js_1.createFileSystemProviderError)('Unknown content type', files_js_1.FileSystemProviderErrorCode.Unknown);
    }
}
