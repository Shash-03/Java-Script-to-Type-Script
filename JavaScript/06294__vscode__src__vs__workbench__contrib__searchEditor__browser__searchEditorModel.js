"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.searchEditorModelFactory = exports.SearchEditorModel = exports.SearchConfigurationModel = void 0;
const model_js_1 = require("../../../../editor/common/services/model.js");
const language_js_1 = require("../../../../editor/common/languages/language.js");
const instantiation_js_1 = require("../../../../platform/instantiation/common/instantiation.js");
const searchEditorSerialization_js_1 = require("./searchEditorSerialization.js");
const workingCopyBackup_js_1 = require("../../../services/workingCopy/common/workingCopyBackup.js");
const constants_js_1 = require("./constants.js");
const types_js_1 = require("../../../../base/common/types.js");
const textModel_js_1 = require("../../../../editor/common/model/textModel.js");
const event_js_1 = require("../../../../base/common/event.js");
const map_js_1 = require("../../../../base/common/map.js");
const search_js_1 = require("../../../services/search/common/search.js");
class SearchConfigurationModel {
    constructor(config) {
        this.config = config;
        this._onConfigDidUpdate = new event_js_1.Emitter();
        this.onConfigDidUpdate = this._onConfigDidUpdate.event;
    }
    updateConfig(config) { this.config = config; this._onConfigDidUpdate.fire(config); }
}
exports.SearchConfigurationModel = SearchConfigurationModel;
class SearchEditorModel {
    constructor(resource) {
        this.resource = resource;
    }
    async resolve() {
        return (0, types_js_1.assertReturnsDefined)(exports.searchEditorModelFactory.models.get(this.resource)).resolve();
    }
}
exports.SearchEditorModel = SearchEditorModel;
class SearchEditorModelFactory {
    constructor() {
        this.models = new map_js_1.ResourceMap();
    }
    initializeModelFromExistingModel(accessor, resource, config) {
        if (this.models.has(resource)) {
            throw Error('Unable to contruct model for resource that already exists');
        }
        const languageService = accessor.get(language_js_1.ILanguageService);
        const modelService = accessor.get(model_js_1.IModelService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const workingCopyBackupService = accessor.get(workingCopyBackup_js_1.IWorkingCopyBackupService);
        let ongoingResolve;
        this.models.set(resource, {
            resolve: () => {
                if (!ongoingResolve) {
                    ongoingResolve = (async () => {
                        const backup = await this.tryFetchModelFromBackupService(resource, languageService, modelService, workingCopyBackupService, instantiationService);
                        if (backup) {
                            return backup;
                        }
                        return Promise.resolve({
                            resultsModel: modelService.getModel(resource) ?? modelService.createModel('', languageService.createById(search_js_1.SEARCH_RESULT_LANGUAGE_ID), resource),
                            configurationModel: new SearchConfigurationModel(config)
                        });
                    })();
                }
                return ongoingResolve;
            }
        });
    }
    initializeModelFromRawData(accessor, resource, config, contents) {
        if (this.models.has(resource)) {
            throw Error('Unable to contruct model for resource that already exists');
        }
        const languageService = accessor.get(language_js_1.ILanguageService);
        const modelService = accessor.get(model_js_1.IModelService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const workingCopyBackupService = accessor.get(workingCopyBackup_js_1.IWorkingCopyBackupService);
        let ongoingResolve;
        this.models.set(resource, {
            resolve: () => {
                if (!ongoingResolve) {
                    ongoingResolve = (async () => {
                        const backup = await this.tryFetchModelFromBackupService(resource, languageService, modelService, workingCopyBackupService, instantiationService);
                        if (backup) {
                            return backup;
                        }
                        return Promise.resolve({
                            resultsModel: modelService.createModel(contents ?? '', languageService.createById(search_js_1.SEARCH_RESULT_LANGUAGE_ID), resource),
                            configurationModel: new SearchConfigurationModel(config)
                        });
                    })();
                }
                return ongoingResolve;
            }
        });
    }
    initializeModelFromExistingFile(accessor, resource, existingFile) {
        if (this.models.has(resource)) {
            throw Error('Unable to contruct model for resource that already exists');
        }
        const languageService = accessor.get(language_js_1.ILanguageService);
        const modelService = accessor.get(model_js_1.IModelService);
        const instantiationService = accessor.get(instantiation_js_1.IInstantiationService);
        const workingCopyBackupService = accessor.get(workingCopyBackup_js_1.IWorkingCopyBackupService);
        let ongoingResolve;
        this.models.set(resource, {
            resolve: async () => {
                if (!ongoingResolve) {
                    ongoingResolve = (async () => {
                        const backup = await this.tryFetchModelFromBackupService(resource, languageService, modelService, workingCopyBackupService, instantiationService);
                        if (backup) {
                            return backup;
                        }
                        const { text, config } = await instantiationService.invokeFunction(searchEditorSerialization_js_1.parseSavedSearchEditor, existingFile);
                        return ({
                            resultsModel: modelService.createModel(text ?? '', languageService.createById(search_js_1.SEARCH_RESULT_LANGUAGE_ID), resource),
                            configurationModel: new SearchConfigurationModel(config)
                        });
                    })();
                }
                return ongoingResolve;
            }
        });
    }
    async tryFetchModelFromBackupService(resource, languageService, modelService, workingCopyBackupService, instantiationService) {
        const backup = await workingCopyBackupService.resolve({ resource, typeId: constants_js_1.SearchEditorWorkingCopyTypeId });
        let model = modelService.getModel(resource);
        if (!model && backup) {
            const factory = await (0, textModel_js_1.createTextBufferFactoryFromStream)(backup.value);
            model = modelService.createModel(factory, languageService.createById(search_js_1.SEARCH_RESULT_LANGUAGE_ID), resource);
        }
        if (model) {
            const existingFile = model.getValue();
            const { text, config } = (0, searchEditorSerialization_js_1.parseSerializedSearchEditor)(existingFile);
            modelService.destroyModel(resource);
            return ({
                resultsModel: modelService.createModel(text ?? '', languageService.createById(search_js_1.SEARCH_RESULT_LANGUAGE_ID), resource),
                configurationModel: new SearchConfigurationModel(config)
            });
        }
        else {
            return undefined;
        }
    }
}
exports.searchEditorModelFactory = new SearchEditorModelFactory();
