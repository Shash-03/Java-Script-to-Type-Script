"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fsPromise = __importStar(require("fs/promises"));
const path_1 = __importDefault(require("path"));
const http = __importStar(require("http"));
const parcelWatcher = __importStar(require("@vscode/watcher"));
/**
 * Launches the server for the monaco editor playground
 */
function main() {
    const server = new HttpServer({ host: 'localhost', port: 5001, cors: true });
    server.use('/', redirectToMonacoEditorPlayground());
    const rootDir = path_1.default.join(__dirname, '..');
    const fileServer = new FileServer(rootDir);
    server.use(fileServer.handleRequest);
    const moduleIdMapper = new SimpleModuleIdPathMapper(path_1.default.join(rootDir, 'out'));
    const editorMainBundle = new CachedBundle('vs/editor/editor.main', moduleIdMapper);
    fileServer.overrideFileContent(editorMainBundle.entryModulePath, () => editorMainBundle.bundle());
    const loaderPath = path_1.default.join(rootDir, 'out/vs/loader.js');
    fileServer.overrideFileContent(loaderPath, async () => Buffer.from(new TextEncoder().encode(makeLoaderJsHotReloadable(await fsPromise.readFile(loaderPath, 'utf8'), new URL('/file-changes', server.url)))));
    const watcher = DirWatcher.watchRecursively(moduleIdMapper.rootDir);
    watcher.onDidChange((path, newContent) => {
        editorMainBundle.setModuleContent(path, newContent);
        editorMainBundle.bundle();
        console.log(`${new Date().toLocaleTimeString()}, file change: ${path}`);
    });
    server.use('/file-changes', handleGetFileChangesRequest(watcher, fileServer, moduleIdMapper));
    console.log(`Server listening on ${server.url}`);
}
setTimeout(main, 0);
class HttpServer {
    constructor(options) {
        this.handler = [];
        this.server = http.createServer(async (req, res) => {
            if (options.cors) {
                res.setHeader('Access-Control-Allow-Origin', '*');
            }
            let i = 0;
            const next = async (req, res) => {
                if (i >= this.handler.length) {
                    res.writeHead(404, { 'Content-Type': 'text/plain' });
                    res.end('404 Not Found');
                    return;
                }
                const handler = this.handler[i];
                i++;
                await handler(req, res, next);
            };
            await next(req, res);
        });
        this.server.listen(options.port, options.host);
        this.url = new URL(`http://${options.host}:${options.port}`);
    }
    use(...args) {
        const handler = args.length === 1 ? args[0] : (req, res, next) => {
            const path = args[0];
            const requestedUrl = new URL(req.url, this.url);
            if (requestedUrl.pathname === path) {
                return args[1](req, res, next);
            }
            else {
                return next(req, res);
            }
        };
        this.handler.push(handler);
    }
}
function redirectToMonacoEditorPlayground() {
    return async (req, res) => {
        const url = new URL('https://microsoft.github.io/monaco-editor/playground.html');
        url.searchParams.append('source', `http://${req.headers.host}/out/vs`);
        res.writeHead(302, { Location: url.toString() });
        res.end();
    };
}
class FileServer {
    constructor(publicDir) {
        this.publicDir = publicDir;
        this.overrides = new Map();
        this.handleRequest = async (req, res, next) => {
            const requestedUrl = new URL(req.url, `http://${req.headers.host}`);
            const pathName = requestedUrl.pathname;
            const filePath = path_1.default.join(this.publicDir, pathName);
            if (!filePath.startsWith(this.publicDir)) {
                res.writeHead(403, { 'Content-Type': 'text/plain' });
                res.end('403 Forbidden');
                return;
            }
            try {
                const override = this.overrides.get(filePath);
                let content;
                if (override) {
                    content = await override();
                }
                else {
                    content = await fsPromise.readFile(filePath);
                }
                const contentType = getContentType(filePath);
                res.writeHead(200, { 'Content-Type': contentType });
                res.end(content);
            }
            catch (err) {
                if (err.code === 'ENOENT') {
                    next(req, res);
                }
                else {
                    res.writeHead(500, { 'Content-Type': 'text/plain' });
                    res.end('500 Internal Server Error');
                }
            }
        };
    }
    filePathToUrlPath(filePath) {
        const relative = path_1.default.relative(this.publicDir, filePath);
        const isSubPath = !!relative && !relative.startsWith('..') && !path_1.default.isAbsolute(relative);
        if (!isSubPath) {
            return undefined;
        }
        const relativePath = relative.replace(/\\/g, '/');
        return `/${relativePath}`;
    }
    overrideFileContent(filePath, content) {
        this.overrides.set(filePath, content);
    }
}
function getContentType(filePath) {
    const extname = path_1.default.extname(filePath);
    switch (extname) {
        case '.js':
            return 'text/javascript';
        case '.css':
            return 'text/css';
        case '.json':
            return 'application/json';
        case '.png':
            return 'image/png';
        case '.jpg':
            return 'image/jpg';
        case '.svg':
            return 'image/svg+xml';
        case '.html':
            return 'text/html';
        case '.wasm':
            return 'application/wasm';
        default:
            return 'text/plain';
    }
}
class DirWatcher {
    static watchRecursively(dir) {
        const listeners = [];
        const fileContents = new Map();
        const event = (handler) => {
            listeners.push(handler);
            return {
                dispose: () => {
                    const idx = listeners.indexOf(handler);
                    if (idx >= 0) {
                        listeners.splice(idx, 1);
                    }
                }
            };
        };
        parcelWatcher.subscribe(dir, async (err, events) => {
            for (const e of events) {
                if (e.type === 'update') {
                    const newContent = await fsPromise.readFile(e.path, 'utf8');
                    if (fileContents.get(e.path) !== newContent) {
                        fileContents.set(e.path, newContent);
                        listeners.forEach(l => l(e.path, newContent));
                    }
                }
            }
        });
        return new DirWatcher(event);
    }
    constructor(onDidChange) {
        this.onDidChange = onDidChange;
    }
}
function handleGetFileChangesRequest(watcher, fileServer, moduleIdMapper) {
    return async (req, res) => {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        const d = watcher.onDidChange((fsPath, newContent) => {
            const path = fileServer.filePathToUrlPath(fsPath);
            if (path) {
                res.write(JSON.stringify({ changedPath: path, moduleId: moduleIdMapper.getModuleId(fsPath), newContent }) + '\n');
            }
        });
        res.on('close', () => d.dispose());
    };
}
function makeLoaderJsHotReloadable(loaderJsCode, fileChangesUrl) {
    loaderJsCode = loaderJsCode.replace(/constructor\(env, scriptLoader, defineFunc, requireFunc, loaderAvailableTimestamp = 0\) {/, '$&globalThis.___globalModuleManager = this; globalThis.vscode = { process: { env: { VSCODE_DEV: true } } }');
    const ___globalModuleManager = undefined;
    // This code will be appended to loader.js
    function $watchChanges(fileChangesUrl) {
        let reloadFn;
        if (globalThis.$sendMessageToParent) {
            reloadFn = () => globalThis.$sendMessageToParent({ kind: 'reload' });
        }
        else if (typeof window !== 'undefined') {
            reloadFn = () => window.location.reload();
        }
        else {
            reloadFn = () => { };
        }
        console.log('Connecting to server to watch for changes...');
        // eslint-disable-next-line local/code-no-any-casts
        fetch(fileChangesUrl)
            .then(async (request) => {
            const reader = request.body.getReader();
            let buffer = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) {
                    break;
                }
                buffer += new TextDecoder().decode(value);
                const lines = buffer.split('\n');
                buffer = lines.pop();
                const changes = [];
                for (const line of lines) {
                    const data = JSON.parse(line);
                    const relativePath = data.changedPath.replace(/\\/g, '/').split('/out/')[1];
                    changes.push({ config: {}, path: data.changedPath, relativePath, newContent: data.newContent });
                }
                const result = handleChanges(changes, 'playground-server');
                if (result.reloadFailedJsFiles.length > 0) {
                    reloadFn();
                }
            }
        }).catch(err => {
            console.error(err);
            setTimeout(() => $watchChanges(fileChangesUrl), 1000);
        });
        function handleChanges(changes, debugSessionName) {
            // This function is stringified and injected into the debuggee.
            const hotReloadData = globalThis.$hotReloadData || (globalThis.$hotReloadData = { count: 0, messageHideTimeout: undefined, shouldReload: false });
            const reloadFailedJsFiles = [];
            for (const change of changes) {
                handleChange(change.relativePath, change.path, change.newContent, change.config);
            }
            return { reloadFailedJsFiles };
            function handleChange(relativePath, path, newSrc, config) {
                if (relativePath.endsWith('.css')) {
                    handleCssChange(relativePath);
                }
                else if (relativePath.endsWith('.js')) {
                    handleJsChange(relativePath, path, newSrc, config);
                }
            }
            function handleCssChange(relativePath) {
                if (typeof document === 'undefined') {
                    return;
                }
                const styleSheet = [...document.querySelectorAll(`link[rel='stylesheet']`)]
                    .find(l => new URL(l.href, document.location.href).pathname.endsWith(relativePath));
                if (styleSheet) {
                    setMessage(`reload ${formatPath(relativePath)} - ${new Date().toLocaleTimeString()}`);
                    console.log(debugSessionName, 'css reloaded', relativePath);
                    styleSheet.href = styleSheet.href.replace(/\?.*/, '') + '?' + Date.now();
                }
                else {
                    setMessage(`could not reload ${formatPath(relativePath)} - ${new Date().toLocaleTimeString()}`);
                    console.log(debugSessionName, 'ignoring css change, as stylesheet is not loaded', relativePath);
                }
            }
            function handleJsChange(relativePath, path, newSrc, config) {
                const moduleIdStr = trimEnd(relativePath, '.js');
                const requireFn = globalThis.require;
                // eslint-disable-next-line local/code-no-any-casts
                const moduleManager = requireFn.moduleManager;
                if (!moduleManager) {
                    console.log(debugSessionName, 'ignoring js change, as moduleManager is not available', relativePath);
                    return;
                }
                const moduleId = moduleManager._moduleIdProvider.getModuleId(moduleIdStr);
                const oldModule = moduleManager._modules2[moduleId];
                if (!oldModule) {
                    console.log(debugSessionName, 'ignoring js change, as module is not loaded', relativePath);
                    return;
                }
                // Check if we can reload
                // eslint-disable-next-line local/code-no-any-casts
                const g = globalThis;
                // A frozen copy of the previous exports
                const oldExports = Object.freeze({ ...oldModule.exports });
                const reloadFn = g.$hotReload_applyNewExports?.({ oldExports, newSrc, config });
                if (!reloadFn) {
                    console.log(debugSessionName, 'ignoring js change, as module does not support hot-reload', relativePath);
                    hotReloadData.shouldReload = true;
                    reloadFailedJsFiles.push({ relativePath, path });
                    setMessage(`hot reload not supported for ${formatPath(relativePath)} - ${new Date().toLocaleTimeString()}`);
                    return;
                }
                // Eval maintains source maps
                function newScript(/* this parameter is used by newSrc */ define) {
                    // eslint-disable-next-line no-eval
                    eval(newSrc); // CodeQL [SM01632] This code is only executed during development. It is required for the hot-reload functionality.
                }
                newScript(/* define */ function (deps, callback) {
                    // Evaluating the new code was successful.
                    // Redefine the module
                    delete moduleManager._modules2[moduleId];
                    moduleManager.defineModule(moduleIdStr, deps, callback);
                    const newModule = moduleManager._modules2[moduleId];
                    // Patch the exports of the old module, so that modules using the old module get the new exports
                    Object.assign(oldModule.exports, newModule.exports);
                    // We override the exports so that future reloads still patch the initial exports.
                    newModule.exports = oldModule.exports;
                    const successful = reloadFn(newModule.exports);
                    if (!successful) {
                        hotReloadData.shouldReload = true;
                        setMessage(`hot reload failed ${formatPath(relativePath)} - ${new Date().toLocaleTimeString()}`);
                        console.log(debugSessionName, 'hot reload was not successful', relativePath);
                        return;
                    }
                    console.log(debugSessionName, 'hot reloaded', moduleIdStr);
                    setMessage(`successfully reloaded ${formatPath(relativePath)} - ${new Date().toLocaleTimeString()}`);
                });
            }
            function setMessage(message) {
                const domElem = (document.querySelector('.titlebar-center .window-title'));
                if (!domElem) {
                    return;
                }
                if (!hotReloadData.timeout) {
                    hotReloadData.originalWindowTitle = domElem.innerText;
                }
                else {
                    clearTimeout(hotReloadData.timeout);
                }
                if (hotReloadData.shouldReload) {
                    message += ' (manual reload required)';
                }
                domElem.innerText = message;
                hotReloadData.timeout = setTimeout(() => {
                    hotReloadData.timeout = undefined;
                    // If wanted, we can restore the previous title message
                    // domElem.replaceChildren(hotReloadData.originalWindowTitle);
                }, 5000);
            }
            function formatPath(path) {
                const parts = path.split('/');
                parts.reverse();
                let result = parts[0];
                parts.shift();
                for (const p of parts) {
                    if (result.length + p.length > 40) {
                        break;
                    }
                    result = p + '/' + result;
                    if (result.length > 20) {
                        break;
                    }
                }
                return result;
            }
            function trimEnd(str, suffix) {
                if (str.endsWith(suffix)) {
                    return str.substring(0, str.length - suffix.length);
                }
                return str;
            }
        }
    }
    const additionalJsCode = `
(${(function () {
        globalThis.$hotReload_deprecateExports = new Set();
    }).toString()})();
${$watchChanges.toString()}
$watchChanges(${JSON.stringify(fileChangesUrl)});
`;
    return `${loaderJsCode}\n${additionalJsCode}`;
}
// #endregion
// #region Bundling
class CachedBundle {
    constructor(moduleId, mapper) {
        this.moduleId = moduleId;
        this.mapper = mapper;
        this.entryModulePath = this.mapper.resolveRequestToPath(this.moduleId);
        this.loader = undefined;
        this.bundlePromise = undefined;
    }
    async bundle() {
        if (!this.bundlePromise) {
            this.bundlePromise = (async () => {
                if (!this.loader) {
                    this.loader = new ModuleLoader(this.mapper);
                    await this.loader.addModuleAndDependencies(this.entryModulePath);
                }
                const editorEntryPoint = await this.loader.getModule(this.entryModulePath);
                const content = bundleWithDependencies(editorEntryPoint);
                return content;
            })();
        }
        return this.bundlePromise;
    }
    async setModuleContent(path, newContent) {
        if (!this.loader) {
            return;
        }
        const module = await this.loader.getModule(path);
        if (module) {
            if (!this.loader.updateContent(module, newContent)) {
                this.loader = undefined;
            }
        }
        this.bundlePromise = undefined;
    }
}
function bundleWithDependencies(module) {
    const visited = new Set();
    const builder = new SourceMapBuilder();
    function visit(module) {
        if (visited.has(module)) {
            return;
        }
        visited.add(module);
        for (const dep of module.dependencies) {
            visit(dep);
        }
        builder.addSource(module.source);
    }
    visit(module);
    const sourceMap = builder.toSourceMap();
    sourceMap.sourceRoot = module.source.sourceMap.sourceRoot;
    const sourceMapBase64Str = Buffer.from(JSON.stringify(sourceMap)).toString('base64');
    builder.addLine(`//# sourceMappingURL=data:application/json;base64,${sourceMapBase64Str}`);
    return builder.toContent();
}
class ModuleLoader {
    constructor(mapper) {
        this.mapper = mapper;
        this.modules = new Map();
    }
    getModule(path) {
        return Promise.resolve(this.modules.get(path));
    }
    updateContent(module, newContent) {
        const parsedModule = parseModule(newContent, module.path, this.mapper);
        if (!parsedModule) {
            return false;
        }
        if (!arrayEquals(parsedModule.dependencyRequests, module.dependencyRequests)) {
            return false;
        }
        module.dependencyRequests = parsedModule.dependencyRequests;
        module.source = parsedModule.source;
        return true;
    }
    async addModuleAndDependencies(path) {
        if (this.modules.has(path)) {
            return this.modules.get(path);
        }
        const promise = (async () => {
            const content = await fsPromise.readFile(path, { encoding: 'utf-8' });
            const parsedModule = parseModule(content, path, this.mapper);
            if (!parsedModule) {
                return undefined;
            }
            const dependencies = (await Promise.all(parsedModule.dependencyRequests.map(async (r) => {
                if (r === 'require' || r === 'exports' || r === 'module') {
                    return null;
                }
                const depPath = this.mapper.resolveRequestToPath(r, path);
                if (!depPath) {
                    return null;
                }
                return await this.addModuleAndDependencies(depPath);
            }))).filter((d) => !!d);
            const module = {
                id: this.mapper.getModuleId(path),
                dependencyRequests: parsedModule.dependencyRequests,
                dependencies,
                path,
                source: parsedModule.source,
            };
            return module;
        })();
        this.modules.set(path, promise);
        return promise;
    }
}
function arrayEquals(a, b) {
    if (a.length !== b.length) {
        return false;
    }
    for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) {
            return false;
        }
    }
    return true;
}
const encoder = new TextEncoder();
function parseModule(content, path, mapper) {
    const m = content.match(/define\((\[.*?\])/);
    if (!m) {
        return undefined;
    }
    const dependencyRequests = JSON.parse(m[1].replace(/'/g, '"'));
    const sourceMapHeader = '//# sourceMappingURL=data:application/json;base64,';
    const idx = content.indexOf(sourceMapHeader);
    let sourceMap = null;
    if (idx !== -1) {
        const sourceMapJsonStr = Buffer.from(content.substring(idx + sourceMapHeader.length), 'base64').toString('utf-8');
        sourceMap = JSON.parse(sourceMapJsonStr);
        content = content.substring(0, idx);
    }
    content = content.replace('define([', `define("${mapper.getModuleId(path)}", [`);
    const contentBuffer = Buffer.from(encoder.encode(content));
    const source = new Source(contentBuffer, sourceMap);
    return { dependencyRequests, source };
}
class SimpleModuleIdPathMapper {
    constructor(rootDir) {
        this.rootDir = rootDir;
    }
    getModuleId(path) {
        if (!path.startsWith(this.rootDir) || !path.endsWith('.js')) {
            return null;
        }
        const moduleId = path.substring(this.rootDir.length + 1);
        return moduleId.replace(/\\/g, '/').substring(0, moduleId.length - 3);
    }
    resolveRequestToPath(request, requestingModulePath) {
        if (request.indexOf('css!') !== -1) {
            return null;
        }
        if (request.startsWith('.')) {
            return path_1.default.join(path_1.default.dirname(requestingModulePath), request + '.js');
        }
        else {
            return path_1.default.join(this.rootDir, request + '.js');
        }
    }
}
// #endregion
// #region SourceMapBuilder
// From https://stackoverflow.com/questions/29905373/how-to-create-sourcemaps-for-concatenated-files with modifications
class Source {
    constructor(content, sourceMap) {
        if (!sourceMap) {
            sourceMap = SourceMapBuilder.emptySourceMap;
        }
        let sourceLines = countNL(content);
        if (content.length > 0 && content[content.length - 1] !== 10) {
            sourceLines++;
            content = Buffer.concat([content, Buffer.from([10])]);
        }
        this.content = content;
        this.sourceMap = sourceMap;
        this.sourceLines = sourceLines;
        this.sourceMapMappings = typeof this.sourceMap.mappings === 'string'
            ? Buffer.from(encoder.encode(sourceMap.mappings))
            : this.sourceMap.mappings;
    }
}
class SourceMapBuilder {
    constructor() {
        this.outputBuffer = new DynamicBuffer();
        this.sources = [];
        this.mappings = new DynamicBuffer();
        this.lastSourceIndex = 0;
        this.lastSourceLine = 0;
        this.lastSourceCol = 0;
    }
    addLine(text) {
        this.outputBuffer.addString(text);
        this.outputBuffer.addByte(10);
        this.mappings.addByte(59); // ;
    }
    addSource(source) {
        const sourceMap = source.sourceMap;
        this.outputBuffer.addBuffer(source.content);
        const sourceRemap = [];
        for (const v of sourceMap.sources) {
            let pos = this.sources.indexOf(v);
            if (pos < 0) {
                pos = this.sources.length;
                this.sources.push(v);
            }
            sourceRemap.push(pos);
        }
        let lastOutputCol = 0;
        const inputMappings = source.sourceMapMappings;
        let outputLine = 0;
        let ip = 0;
        let inOutputCol = 0;
        let inSourceIndex = 0;
        let inSourceLine = 0;
        let inSourceCol = 0;
        let shift = 0;
        let value = 0;
        let valpos = 0;
        const commit = () => {
            if (valpos === 0) {
                return;
            }
            this.mappings.addVLQ(inOutputCol - lastOutputCol);
            lastOutputCol = inOutputCol;
            if (valpos === 1) {
                valpos = 0;
                return;
            }
            const outSourceIndex = sourceRemap[inSourceIndex];
            this.mappings.addVLQ(outSourceIndex - this.lastSourceIndex);
            this.lastSourceIndex = outSourceIndex;
            this.mappings.addVLQ(inSourceLine - this.lastSourceLine);
            this.lastSourceLine = inSourceLine;
            this.mappings.addVLQ(inSourceCol - this.lastSourceCol);
            this.lastSourceCol = inSourceCol;
            valpos = 0;
        };
        while (ip < inputMappings.length) {
            let b = inputMappings[ip++];
            if (b === 59) { // ;
                commit();
                this.mappings.addByte(59);
                inOutputCol = 0;
                lastOutputCol = 0;
                outputLine++;
            }
            else if (b === 44) { // ,
                commit();
                this.mappings.addByte(44);
            }
            else {
                b = charToInteger[b];
                if (b === 255) {
                    throw new Error('Invalid sourceMap');
                }
                value += (b & 31) << shift;
                if (b & 32) {
                    shift += 5;
                }
                else {
                    const shouldNegate = value & 1;
                    value >>= 1;
                    if (shouldNegate) {
                        value = -value;
                    }
                    switch (valpos) {
                        case 0:
                            inOutputCol += value;
                            break;
                        case 1:
                            inSourceIndex += value;
                            break;
                        case 2:
                            inSourceLine += value;
                            break;
                        case 3:
                            inSourceCol += value;
                            break;
                    }
                    valpos++;
                    value = shift = 0;
                }
            }
        }
        commit();
        while (outputLine < source.sourceLines) {
            this.mappings.addByte(59);
            outputLine++;
        }
    }
    toContent() {
        return this.outputBuffer.toBuffer();
    }
    toSourceMap(sourceRoot) {
        return { version: 3, sourceRoot, sources: this.sources, mappings: this.mappings.toBuffer().toString() };
    }
}
SourceMapBuilder.emptySourceMap = { version: 3, sources: [], mappings: Buffer.alloc(0) };
const charToInteger = Buffer.alloc(256);
const integerToChar = Buffer.alloc(64);
charToInteger.fill(255);
'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/='.split('').forEach((char, i) => {
    charToInteger[char.charCodeAt(0)] = i;
    integerToChar[i] = char.charCodeAt(0);
});
class DynamicBuffer {
    constructor() {
        this.buffer = Buffer.alloc(512);
        this.size = 0;
    }
    ensureCapacity(capacity) {
        if (this.buffer.length >= capacity) {
            return;
        }
        const oldBuffer = this.buffer;
        this.buffer = Buffer.alloc(Math.max(oldBuffer.length * 2, capacity));
        oldBuffer.copy(this.buffer);
    }
    addByte(b) {
        this.ensureCapacity(this.size + 1);
        this.buffer[this.size++] = b;
    }
    addVLQ(num) {
        let clamped;
        if (num < 0) {
            num = (-num << 1) | 1;
        }
        else {
            num <<= 1;
        }
        do {
            clamped = num & 31;
            num >>= 5;
            if (num > 0) {
                clamped |= 32;
            }
            this.addByte(integerToChar[clamped]);
        } while (num > 0);
    }
    addString(s) {
        const l = Buffer.byteLength(s);
        this.ensureCapacity(this.size + l);
        this.buffer.write(s, this.size);
        this.size += l;
    }
    addBuffer(b) {
        this.ensureCapacity(this.size + b.length);
        b.copy(this.buffer, this.size);
        this.size += b.length;
    }
    toBuffer() {
        return this.buffer.slice(0, this.size);
    }
}
function countNL(b) {
    let res = 0;
    for (let i = 0; i < b.length; i++) {
        if (b[i] === 10) {
            res++;
        }
    }
    return res;
}
// #endregion
