"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileDialogService = void 0;
const dialogs_js_1 = require("../../../../platform/dialogs/common/dialogs.js");
const extensions_js_1 = require("../../../../platform/instantiation/common/extensions.js");
const abstractFileDialogService_js_1 = require("./abstractFileDialogService.js");
const network_js_1 = require("../../../../base/common/network.js");
const decorators_js_1 = require("../../../../base/common/decorators.js");
const nls_js_1 = require("../../../../nls.js");
const mime_js_1 = require("../../../../base/common/mime.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const dom_js_1 = require("../../../../base/browser/dom.js");
const severity_js_1 = __importDefault(require("../../../../base/common/severity.js"));
const buffer_js_1 = require("../../../../base/common/buffer.js");
const dnd_js_1 = require("../../../../platform/dnd/browser/dnd.js");
const iterator_js_1 = require("../../../../base/common/iterator.js");
const webFileSystemAccess_js_1 = require("../../../../platform/files/browser/webFileSystemAccess.js");
const embeddedCodeEditorWidget_js_1 = require("../../../../editor/browser/widget/codeEditor/embeddedCodeEditorWidget.js");
let FileDialogService = (() => {
    var _a;
    let _classSuper = abstractFileDialogService_js_1.AbstractFileDialogService;
    let _instanceExtraInitializers = [];
    let _get_fileSystemProvider_decorators;
    return _a = class FileDialogService extends _classSuper {
            get fileSystemProvider() {
                return this.fileService.getProvider(network_js_1.Schemas.file);
            }
            async pickFileFolderAndOpen(options) {
                const schema = this.getFileSystemSchema(options);
                if (!options.defaultUri) {
                    options.defaultUri = await this.defaultFilePath(schema);
                }
                if (this.shouldUseSimplified(schema)) {
                    return super.pickFileFolderAndOpenSimplified(schema, options, false);
                }
                throw new Error((0, nls_js_1.localize)('pickFolderAndOpen', "Can't open folders, try adding a folder to the workspace instead."));
            }
            addFileSchemaIfNeeded(schema, isFolder) {
                return (schema === network_js_1.Schemas.untitled) ? [network_js_1.Schemas.file]
                    : (((schema !== network_js_1.Schemas.file) && (!isFolder || (schema !== network_js_1.Schemas.vscodeRemote))) ? [schema, network_js_1.Schemas.file] : [schema]);
            }
            async pickFileAndOpen(options) {
                const schema = this.getFileSystemSchema(options);
                if (!options.defaultUri) {
                    options.defaultUri = await this.defaultFilePath(schema);
                }
                if (this.shouldUseSimplified(schema)) {
                    return super.pickFileAndOpenSimplified(schema, options, false);
                }
                const activeWindow = (0, dom_js_1.getActiveWindow)();
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.supported(activeWindow)) {
                    return this.showUnsupportedBrowserWarning('open');
                }
                let fileHandle = undefined;
                try {
                    ([fileHandle] = await activeWindow.showOpenFilePicker({ multiple: false }));
                }
                catch (error) {
                    return; // `showOpenFilePicker` will throw an error when the user cancels
                }
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.isFileSystemFileHandle(fileHandle)) {
                    return;
                }
                const uri = await this.fileSystemProvider.registerFileHandle(fileHandle);
                this.addFileToRecentlyOpened(uri);
                await this.openerService.open(uri, { fromUserGesture: true, editorOptions: { pinned: true } });
            }
            async pickFolderAndOpen(options) {
                const schema = this.getFileSystemSchema(options);
                if (!options.defaultUri) {
                    options.defaultUri = await this.defaultFolderPath(schema);
                }
                if (this.shouldUseSimplified(schema)) {
                    return super.pickFolderAndOpenSimplified(schema, options);
                }
                throw new Error((0, nls_js_1.localize)('pickFolderAndOpen', "Can't open folders, try adding a folder to the workspace instead."));
            }
            async pickWorkspaceAndOpen(options) {
                options.availableFileSystems = this.getWorkspaceAvailableFileSystems(options);
                const schema = this.getFileSystemSchema(options);
                if (!options.defaultUri) {
                    options.defaultUri = await this.defaultWorkspacePath(schema);
                }
                if (this.shouldUseSimplified(schema)) {
                    return super.pickWorkspaceAndOpenSimplified(schema, options);
                }
                throw new Error((0, nls_js_1.localize)('pickWorkspaceAndOpen', "Can't open workspaces, try adding a folder to the workspace instead."));
            }
            async pickFileToSave(defaultUri, availableFileSystems) {
                const schema = this.getFileSystemSchema({ defaultUri, availableFileSystems });
                const options = this.getPickFileToSaveDialogOptions(defaultUri, availableFileSystems);
                if (this.shouldUseSimplified(schema)) {
                    return super.pickFileToSaveSimplified(schema, options);
                }
                const activeWindow = (0, dom_js_1.getActiveWindow)();
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.supported(activeWindow)) {
                    return this.showUnsupportedBrowserWarning('save');
                }
                let fileHandle = undefined;
                const startIn = iterator_js_1.Iterable.first(this.fileSystemProvider.directories);
                try {
                    fileHandle = await activeWindow.showSaveFilePicker({ types: this.getFilePickerTypes(options.filters), ...{ suggestedName: (0, resources_js_1.basename)(defaultUri), startIn } });
                }
                catch (error) {
                    return; // `showSaveFilePicker` will throw an error when the user cancels
                }
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.isFileSystemFileHandle(fileHandle)) {
                    return undefined;
                }
                return this.fileSystemProvider.registerFileHandle(fileHandle);
            }
            getFilePickerTypes(filters) {
                return filters?.filter(filter => {
                    return !((filter.extensions.length === 1) && ((filter.extensions[0] === '*') || filter.extensions[0] === ''));
                }).map((filter) => {
                    const accept = {};
                    const extensions = filter.extensions.filter(ext => (ext.indexOf('-') < 0) && (ext.indexOf('*') < 0) && (ext.indexOf('_') < 0));
                    accept[((0, mime_js_1.getMediaOrTextMime)(`fileName.${filter.extensions[0]}`) ?? 'text/plain')] = extensions.map(ext => ext.startsWith('.') ? ext : `.${ext}`);
                    return {
                        description: filter.name,
                        accept
                    };
                });
            }
            async showSaveDialog(options) {
                const schema = this.getFileSystemSchema(options);
                if (this.shouldUseSimplified(schema)) {
                    return super.showSaveDialogSimplified(schema, options);
                }
                const activeWindow = (0, dom_js_1.getActiveWindow)();
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.supported(activeWindow)) {
                    return this.showUnsupportedBrowserWarning('save');
                }
                let fileHandle = undefined;
                const startIn = iterator_js_1.Iterable.first(this.fileSystemProvider.directories);
                try {
                    fileHandle = await activeWindow.showSaveFilePicker({ types: this.getFilePickerTypes(options.filters), ...options.defaultUri ? { suggestedName: (0, resources_js_1.basename)(options.defaultUri) } : undefined, ...{ startIn } });
                }
                catch (error) {
                    return undefined; // `showSaveFilePicker` will throw an error when the user cancels
                }
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.isFileSystemFileHandle(fileHandle)) {
                    return undefined;
                }
                return this.fileSystemProvider.registerFileHandle(fileHandle);
            }
            async showOpenDialog(options) {
                const schema = this.getFileSystemSchema(options);
                if (this.shouldUseSimplified(schema)) {
                    return super.showOpenDialogSimplified(schema, options);
                }
                const activeWindow = (0, dom_js_1.getActiveWindow)();
                if (!webFileSystemAccess_js_1.WebFileSystemAccess.supported(activeWindow)) {
                    return this.showUnsupportedBrowserWarning('open');
                }
                let uri;
                const startIn = iterator_js_1.Iterable.first(this.fileSystemProvider.directories) ?? 'documents';
                try {
                    if (options.canSelectFiles) {
                        const handle = await activeWindow.showOpenFilePicker({ multiple: false, types: this.getFilePickerTypes(options.filters), ...{ startIn } });
                        if (handle.length === 1 && webFileSystemAccess_js_1.WebFileSystemAccess.isFileSystemFileHandle(handle[0])) {
                            uri = await this.fileSystemProvider.registerFileHandle(handle[0]);
                        }
                    }
                    else {
                        const handle = await activeWindow.showDirectoryPicker({ ...{ startIn } });
                        uri = await this.fileSystemProvider.registerDirectoryHandle(handle);
                    }
                }
                catch (error) {
                    // ignore - `showOpenFilePicker` / `showDirectoryPicker` will throw an error when the user cancels
                }
                return uri ? [uri] : undefined;
            }
            async showUnsupportedBrowserWarning(context) {
                // When saving, try to just download the contents
                // of the active text editor if any as a workaround
                if (context === 'save') {
                    const activeCodeEditor = this.codeEditorService.getActiveCodeEditor();
                    if (!(activeCodeEditor instanceof embeddedCodeEditorWidget_js_1.EmbeddedCodeEditorWidget)) {
                        const activeTextModel = activeCodeEditor?.getModel();
                        if (activeTextModel) {
                            (0, dom_js_1.triggerDownload)(buffer_js_1.VSBuffer.fromString(activeTextModel.getValue()).buffer, (0, resources_js_1.basename)(activeTextModel.uri));
                            return;
                        }
                    }
                }
                // Otherwise inform the user about options
                const buttons = [
                    {
                        label: (0, nls_js_1.localize)({ key: 'openRemote', comment: ['&& denotes a mnemonic'] }, "&&Open Remote..."),
                        run: async () => { await this.commandService.executeCommand('workbench.action.remote.showMenu'); }
                    },
                    {
                        label: (0, nls_js_1.localize)({ key: 'learnMore', comment: ['&& denotes a mnemonic'] }, "&&Learn More"),
                        run: async () => { await this.openerService.open('https://aka.ms/VSCodeWebLocalFileSystemAccess'); }
                    }
                ];
                if (context === 'open') {
                    buttons.push({
                        label: (0, nls_js_1.localize)({ key: 'openFiles', comment: ['&& denotes a mnemonic'] }, "Open &&Files..."),
                        run: async () => {
                            const files = await (0, dom_js_1.triggerUpload)();
                            if (files) {
                                const filesData = (await this.instantiationService.invokeFunction(accessor => (0, dnd_js_1.extractFileListData)(accessor, files))).filter(fileData => !fileData.isDirectory);
                                if (filesData.length > 0) {
                                    this.editorService.openEditors(filesData.map(fileData => {
                                        return {
                                            resource: fileData.resource,
                                            contents: fileData.contents?.toString(),
                                            options: { pinned: true }
                                        };
                                    }));
                                }
                            }
                        }
                    });
                }
                await this.dialogService.prompt({
                    type: severity_js_1.default.Warning,
                    message: (0, nls_js_1.localize)('unsupportedBrowserMessage', "Opening Local Folders is Unsupported"),
                    detail: (0, nls_js_1.localize)('unsupportedBrowserDetail', "Your browser doesn't support opening local folders.\nYou can either open single files or open a remote repository."),
                    buttons
                });
                return undefined;
            }
            shouldUseSimplified(scheme) {
                return ![network_js_1.Schemas.file, network_js_1.Schemas.vscodeUserData, network_js_1.Schemas.tmp].includes(scheme);
            }
            constructor() {
                super(...arguments);
                __runInitializers(this, _instanceExtraInitializers);
            }
        },
        (() => {
            const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(_classSuper[Symbol.metadata] ?? null) : void 0;
            _get_fileSystemProvider_decorators = [decorators_js_1.memoize];
            __esDecorate(_a, null, _get_fileSystemProvider_decorators, { kind: "getter", name: "fileSystemProvider", static: false, private: false, access: { has: obj => "fileSystemProvider" in obj, get: obj => obj.fileSystemProvider }, metadata: _metadata }, null, _instanceExtraInitializers);
            if (_metadata) Object.defineProperty(_a, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        })(),
        _a;
})();
exports.FileDialogService = FileDialogService;
(0, extensions_js_1.registerSingleton)(dialogs_js_1.IFileDialogService, FileDialogService, extensions_js_1.InstantiationType.Delayed);
