"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOrMakeSearchEditorInput = exports.SearchEditorInput = exports.SEARCH_EDITOR_EXT = void 0;
require("./media/searchEditor.css");
const event_js_1 = require("../../../../base/common/event.js");
const path_js_1 = require("../../../../base/common/path.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const model_js_1 = require("../../../../editor/common/model.js");
const nls_js_1 = require("../../../../nls.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const storage_js_1 = require("../../../../platform/storage/common/storage.js");
const editor_js_1 = require("../../../common/editor.js");
const memento_js_1 = require("../../../common/memento.js");
const constants_js_1 = require("./constants.js");
const searchEditorModel_js_1 = require("./searchEditorModel.js");
const searchEditorSerialization_js_1 = require("./searchEditorSerialization.js");
const workingCopy_js_1 = require("../../../services/workingCopy/common/workingCopy.js");
const configuration_js_1 = require("../../../../platform/configuration/common/configuration.js");
const buffer_js_1 = require("../../../../base/common/buffer.js");
const editorInput_js_1 = require("../../../common/editor/editorInput.js");
const codicons_js_1 = require("../../../../base/common/codicons.js");
const iconRegistry_js_1 = require("../../../../platform/theme/common/iconRegistry.js");
exports.SEARCH_EDITOR_EXT = '.code-search';
const SearchEditorIcon = (0, iconRegistry_js_1.registerIcon)('search-editor-label-icon', codicons_js_1.Codicon.search, (0, nls_js_1.localize)('searchEditorLabelIcon', 'Icon of the search editor label.'));
class SearchEditorInput extends editorInput_js_1.EditorInput {
    get typeId() {
        return SearchEditorInput.ID;
    }
    get editorId() {
        return this.typeId;
    }
    getIcon() {
        return SearchEditorIcon;
    }
    get capabilities() {
        let capabilities = editor_js_1.EditorInputCapabilities.None;
        if (!this.backingUri) {
            capabilities |= editor_js_1.EditorInputCapabilities.Untitled;
        }
        return capabilities;
    }
    get resource() {
        return this.backingUri || this.modelUri;
    }
    constructor(modelUri, backingUri, modelService, textFileService, fileDialogService, instantiationService, workingCopyService, telemetryService, pathService, storageService) {
        super();
        this.modelUri = modelUri;
        this.backingUri = backingUri;
        this.modelService = modelService;
        this.textFileService = textFileService;
        this.fileDialogService = fileDialogService;
        this.instantiationService = instantiationService;
        this.workingCopyService = workingCopyService;
        this.telemetryService = telemetryService;
        this.pathService = pathService;
        this.dirty = false;
        this._onDidChangeContent = this._register(new event_js_1.Emitter());
        this.onDidChangeContent = this._onDidChangeContent.event;
        this._onDidSave = this._register(new event_js_1.Emitter());
        this.onDidSave = this._onDidSave.event;
        this.oldDecorationsIDs = [];
        this.model = instantiationService.createInstance(searchEditorModel_js_1.SearchEditorModel, modelUri);
        if (this.modelUri.scheme !== constants_js_1.SearchEditorScheme) {
            throw Error('SearchEditorInput must be invoked with a SearchEditorScheme uri');
        }
        this.memento = new memento_js_1.Memento(SearchEditorInput.ID, storageService);
        this._register(storageService.onWillSaveState(() => this.memento.saveMemento()));
        const input = this;
        const workingCopyAdapter = new class {
            constructor() {
                this.typeId = constants_js_1.SearchEditorWorkingCopyTypeId;
                this.resource = input.modelUri;
                this.capabilities = input.hasCapability(editor_js_1.EditorInputCapabilities.Untitled) ? workingCopy_js_1.WorkingCopyCapabilities.Untitled : workingCopy_js_1.WorkingCopyCapabilities.None;
                this.onDidChangeDirty = input.onDidChangeDirty;
                this.onDidChangeContent = input.onDidChangeContent;
                this.onDidSave = input.onDidSave;
            }
            get name() { return input.getName(); }
            isDirty() { return input.isDirty(); }
            isModified() { return input.isDirty(); }
            backup(token) { return input.backup(token); }
            save(options) { return input.save(0, options).then(editor => !!editor); }
            revert(options) { return input.revert(0, options); }
        };
        this._register(this.workingCopyService.registerWorkingCopy(workingCopyAdapter));
    }
    async save(group, options) {
        if (((await this.resolveModels()).resultsModel).isDisposed()) {
            return;
        }
        if (this.backingUri) {
            await this.textFileService.write(this.backingUri, await this.serializeForDisk(), options);
            this.setDirty(false);
            this._onDidSave.fire({ reason: options?.reason, source: options?.source });
            return this;
        }
        else {
            return this.saveAs(group, options);
        }
    }
    tryReadConfigSync() {
        return this._cachedConfigurationModel?.config;
    }
    async serializeForDisk() {
        const { configurationModel, resultsModel } = await this.resolveModels();
        return (0, searchEditorSerialization_js_1.serializeSearchConfiguration)(configurationModel.config) + '\n' + resultsModel.getValue();
    }
    registerConfigChangeListeners(model) {
        this.configChangeListenerDisposable?.dispose();
        if (!this.isDisposed()) {
            this.configChangeListenerDisposable = model.onConfigDidUpdate(() => {
                if (this.lastLabel !== this.getName()) {
                    this._onDidChangeLabel.fire();
                    this.lastLabel = this.getName();
                }
                this.memento.getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE).searchConfig = model.config;
            });
            this._register(this.configChangeListenerDisposable);
        }
    }
    async resolveModels() {
        return this.model.resolve().then(data => {
            this._cachedResultsModel = data.resultsModel;
            this._cachedConfigurationModel = data.configurationModel;
            if (this.lastLabel !== this.getName()) {
                this._onDidChangeLabel.fire();
                this.lastLabel = this.getName();
            }
            this.registerConfigChangeListeners(data.configurationModel);
            return data;
        });
    }
    async saveAs(group, options) {
        const path = await this.fileDialogService.pickFileToSave(await this.suggestFileName(), options?.availableFileSystems);
        if (path) {
            this.telemetryService.publicLog2('searchEditor/saveSearchResults');
            const toWrite = await this.serializeForDisk();
            if (await this.textFileService.create([{ resource: path, value: toWrite, options: { overwrite: true } }])) {
                this.setDirty(false);
                if (!(0, resources_js_1.isEqual)(path, this.modelUri)) {
                    const input = this.instantiationService.invokeFunction(exports.getOrMakeSearchEditorInput, { fileUri: path, from: 'existingFile' });
                    input.setMatchRanges(this.getMatchRanges());
                    return input;
                }
                return this;
            }
        }
        return undefined;
    }
    getName(maxLength = 12) {
        const trimToMax = (label) => (label.length < maxLength ? label : `${label.slice(0, maxLength - 3)}...`);
        if (this.backingUri) {
            const originalURI = editor_js_1.EditorResourceAccessor.getOriginalUri(this);
            return (0, nls_js_1.localize)('searchTitle.withQuery', "Search: {0}", (0, path_js_1.basename)((originalURI ?? this.backingUri).path, exports.SEARCH_EDITOR_EXT));
        }
        const query = this._cachedConfigurationModel?.config?.query?.trim();
        if (query) {
            return (0, nls_js_1.localize)('searchTitle.withQuery', "Search: {0}", trimToMax(query));
        }
        return (0, nls_js_1.localize)('searchTitle', "Search");
    }
    setDirty(dirty) {
        const wasDirty = this.dirty;
        this.dirty = dirty;
        if (wasDirty !== dirty) {
            this._onDidChangeDirty.fire();
        }
    }
    isDirty() {
        return this.dirty;
    }
    async rename(group, target) {
        if ((0, resources_js_1.extname)(target) === exports.SEARCH_EDITOR_EXT) {
            return {
                editor: this.instantiationService.invokeFunction(exports.getOrMakeSearchEditorInput, { from: 'existingFile', fileUri: target })
            };
        }
        // Ignore move if editor was renamed to a different file extension
        return undefined;
    }
    dispose() {
        this.modelService.destroyModel(this.modelUri);
        super.dispose();
    }
    matches(other) {
        if (super.matches(other)) {
            return true;
        }
        if (other instanceof SearchEditorInput) {
            return !!(other.modelUri.fragment && other.modelUri.fragment === this.modelUri.fragment) || !!(other.backingUri && (0, resources_js_1.isEqual)(other.backingUri, this.backingUri));
        }
        return false;
    }
    getMatchRanges() {
        return (this._cachedResultsModel?.getAllDecorations() ?? [])
            .filter(decoration => decoration.options.className === constants_js_1.SearchEditorFindMatchClass)
            .filter(({ range }) => !(range.startColumn === 1 && range.endColumn === 1))
            .map(({ range }) => range);
    }
    async setMatchRanges(ranges) {
        this.oldDecorationsIDs = (await this.resolveModels()).resultsModel.deltaDecorations(this.oldDecorationsIDs, ranges.map(range => ({ range, options: { description: 'search-editor-find-match', className: constants_js_1.SearchEditorFindMatchClass, stickiness: model_js_1.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges } })));
    }
    async revert(group, options) {
        if (options?.soft) {
            this.setDirty(false);
            return;
        }
        if (this.backingUri) {
            const { config, text } = await this.instantiationService.invokeFunction(searchEditorSerialization_js_1.parseSavedSearchEditor, this.backingUri);
            const { resultsModel, configurationModel } = await this.resolveModels();
            resultsModel.setValue(text);
            configurationModel.updateConfig(config);
        }
        else {
            (await this.resolveModels()).resultsModel.setValue('');
        }
        super.revert(group, options);
        this.setDirty(false);
    }
    async backup(token) {
        const contents = await this.serializeForDisk();
        if (token.isCancellationRequested) {
            return {};
        }
        return {
            content: (0, buffer_js_1.bufferToReadable)(buffer_js_1.VSBuffer.fromString(contents))
        };
    }
    async suggestFileName() {
        const query = (await this.resolveModels()).configurationModel.config.query;
        const searchFileName = (query.replace(/[^\w \-_]+/g, '_') || 'Search') + exports.SEARCH_EDITOR_EXT;
        return (0, resources_js_1.joinPath)(await this.fileDialogService.defaultFilePath(this.pathService.defaultUriScheme), searchFileName);
    }
    toUntyped() {
        if (this.hasCapability(editor_js_1.EditorInputCapabilities.Untitled)) {
            return undefined;
        }
        return {
            resource: this.resource,
            options: {
                override: SearchEditorInput.ID
            }
        };
    }
    copy() {
        // Generate a new modelUri for the split editor
        const newModelUri = uri_js_1.URI.from({ scheme: constants_js_1.SearchEditorScheme, fragment: `${Math.random()}` });
        const config = this._cachedConfigurationModel?.config ?? {};
        const results = this._cachedResultsModel?.getValue() ?? '';
        // Use the 'rawData' variant and pass modelUri
        return this.instantiationService.invokeFunction(exports.getOrMakeSearchEditorInput, 
        // eslint-disable-next-line local/code-no-any-casts
        { from: 'rawData', config, resultsContents: results, modelUri: newModelUri } // modelUri is not in the type, but we handle it below
        );
    }
}
exports.SearchEditorInput = SearchEditorInput;
SearchEditorInput.ID = constants_js_1.SearchEditorInputTypeId;
const getOrMakeSearchEditorInput = (accessor, existingData) => {
    const storageService = accessor.get(storage_js_1.IStorageService);
    const configurationService = accessor.get(configuration_js_1.IConfigurationService);
    const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
    let modelUri;
    if (existingData.from === 'model') {
        modelUri = existingData.modelUri;
    }
    else if (existingData.from === 'rawData' && existingData.modelUri) {
        modelUri = existingData.modelUri;
    }
    else {
        modelUri = uri_js_1.URI.from({ scheme: constants_js_1.SearchEditorScheme, fragment: `${Math.random()}` });
    }
    if (!searchEditorModel_js_1.searchEditorModelFactory.models.has(modelUri)) {
        if (existingData.from === 'existingFile') {
            instantiationService.invokeFunction(accessor => searchEditorModel_js_1.searchEditorModelFactory.initializeModelFromExistingFile(accessor, modelUri, existingData.fileUri));
        }
        else {
            const searchEditorSettings = configurationService.getValue('search').searchEditor;
            const reuseOldSettings = searchEditorSettings.reusePriorSearchConfiguration;
            const defaultNumberOfContextLines = searchEditorSettings.defaultNumberOfContextLines;
            const priorConfig = reuseOldSettings ? new memento_js_1.Memento(SearchEditorInput.ID, storageService).getMemento(storage_js_1.StorageScope.WORKSPACE, storage_js_1.StorageTarget.MACHINE).searchConfig ?? {} : {};
            const defaultConfig = (0, searchEditorSerialization_js_1.defaultSearchConfig)();
            const config = { ...defaultConfig, ...priorConfig, ...existingData.config };
            if (defaultNumberOfContextLines !== null && defaultNumberOfContextLines !== undefined) {
                config.contextLines = existingData?.config?.contextLines ?? defaultNumberOfContextLines;
            }
            if (existingData.from === 'rawData') {
                if (existingData.resultsContents) {
                    config.contextLines = 0;
                }
                instantiationService.invokeFunction(accessor => searchEditorModel_js_1.searchEditorModelFactory.initializeModelFromRawData(accessor, modelUri, config, existingData.resultsContents));
            }
            else {
                instantiationService.invokeFunction(accessor => searchEditorModel_js_1.searchEditorModelFactory.initializeModelFromExistingModel(accessor, modelUri, config));
            }
        }
    }
    return instantiationService.createInstance(SearchEditorInput, modelUri, existingData.from === 'existingFile'
        ? existingData.fileUri
        : existingData.from === 'model'
            ? existingData.backupOf
            : undefined);
};
exports.getOrMakeSearchEditorInput = getOrMakeSearchEditorInput;
