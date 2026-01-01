"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.MergeEditorInput = exports.MergeEditorInputData = void 0;
const assert_js_1 = require("../../../../base/common/assert.js");
const observable_js_1 = require("../../../../base/common/observable.js");
const resources_js_1 = require("../../../../base/common/resources.js");
const types_js_1 = require("../../../../base/common/types.js");
const nls_js_1 = require("../../../../nls.js");
const editor_js_1 = require("../../../common/editor.js");
const textResourceEditorInput_js_1 = require("../../../common/editor/textResourceEditorInput.js");
const mergeEditorInputModel_js_1 = require("./mergeEditorInputModel.js");
const telemetry_js_1 = require("./telemetry.js");
const aria_js_1 = require("../../../../base/browser/ui/aria/aria.js");
class MergeEditorInputData {
    constructor(uri, title, detail, description) {
        this.uri = uri;
        this.title = title;
        this.detail = detail;
        this.description = description;
    }
}
exports.MergeEditorInputData = MergeEditorInputData;
class MergeEditorInput extends textResourceEditorInput_js_1.AbstractTextResourceEditorInput {
    get useWorkingCopy() {
        return this.configurationService.getValue('mergeEditor.useWorkingCopy') ?? false;
    }
    constructor(base, input1, input2, result, _instaService, editorService, textFileService, labelService, fileService, configurationService, filesConfigurationService, textResourceConfigurationService, customEditorLabelService, logService) {
        super(result, undefined, editorService, textFileService, labelService, fileService, filesConfigurationService, textResourceConfigurationService, customEditorLabelService);
        this.base = base;
        this.input1 = input1;
        this.input2 = input2;
        this.result = result;
        this._instaService = _instaService;
        this.configurationService = configurationService;
        this.logService = logService;
        this._focusedEditor = 'result';
        this.closeHandler = {
            showConfirm: () => this._inputModel?.shouldConfirmClose() ?? false,
            confirm: async (editors) => {
                (0, assert_js_1.assertFn)(() => editors.every(e => e.editor instanceof MergeEditorInput));
                const inputModels = editors.map(e => e.editor._inputModel).filter(types_js_1.isDefined);
                return await this._inputModel.confirmClose(inputModels);
            },
        };
        this.mergeEditorModeFactory = this._instaService.createInstance(this.useWorkingCopy
            ? mergeEditorInputModel_js_1.TempFileMergeEditorModeFactory
            : mergeEditorInputModel_js_1.WorkspaceMergeEditorModeFactory, this._instaService.createInstance(telemetry_js_1.MergeEditorTelemetry));
    }
    dispose() {
        super.dispose();
    }
    get typeId() {
        return MergeEditorInput.ID;
    }
    get editorId() {
        return editor_js_1.DEFAULT_EDITOR_ASSOCIATION.id;
    }
    get capabilities() {
        let capabilities = super.capabilities | editor_js_1.EditorInputCapabilities.MultipleEditors;
        if (this.useWorkingCopy) {
            capabilities |= editor_js_1.EditorInputCapabilities.Untitled;
        }
        return capabilities;
    }
    getName() {
        return (0, nls_js_1.localize)('name', "Merging: {0}", super.getName());
    }
    async resolve() {
        if (!this._inputModel) {
            const inputModel = this._register(await this.mergeEditorModeFactory.createInputModel({
                base: this.base,
                input1: this.input1,
                input2: this.input2,
                result: this.result,
            }));
            this._inputModel = inputModel;
            this._register((0, observable_js_1.autorun)(reader => {
                /** @description fire dirty event */
                inputModel.isDirty.read(reader);
                this._onDidChangeDirty.fire();
            }));
            await this._inputModel.model.onInitialized;
        }
        return this._inputModel;
    }
    async accept() {
        await this._inputModel?.accept();
    }
    async save(group, options) {
        await this._inputModel?.save(options);
        return undefined;
    }
    toUntyped() {
        return {
            input1: { resource: this.input1.uri, label: this.input1.title, description: this.input1.description, detail: this.input1.detail },
            input2: { resource: this.input2.uri, label: this.input2.title, description: this.input2.description, detail: this.input2.detail },
            base: { resource: this.base },
            result: { resource: this.result },
            options: {
                override: this.typeId
            }
        };
    }
    matches(otherInput) {
        if (this === otherInput) {
            return true;
        }
        if (otherInput instanceof MergeEditorInput) {
            return (0, resources_js_1.isEqual)(this.base, otherInput.base)
                && (0, resources_js_1.isEqual)(this.input1.uri, otherInput.input1.uri)
                && (0, resources_js_1.isEqual)(this.input2.uri, otherInput.input2.uri)
                && (0, resources_js_1.isEqual)(this.result, otherInput.result);
        }
        if ((0, editor_js_1.isResourceMergeEditorInput)(otherInput)) {
            return (this.editorId === otherInput.options?.override || otherInput.options?.override === undefined)
                && (0, resources_js_1.isEqual)(this.base, otherInput.base.resource)
                && (0, resources_js_1.isEqual)(this.input1.uri, otherInput.input1.resource)
                && (0, resources_js_1.isEqual)(this.input2.uri, otherInput.input2.resource)
                && (0, resources_js_1.isEqual)(this.result, otherInput.result.resource);
        }
        return false;
    }
    async revert(group, options) {
        return this._inputModel?.revert(options);
    }
    // ---- FileEditorInput
    isDirty() {
        return this._inputModel?.isDirty.get() ?? false;
    }
    setLanguageId(languageId, source) {
        this._inputModel?.model.setLanguageId(languageId, source);
    }
    /**
     * Updates the focused editor and triggers a name change event
     */
    updateFocusedEditor(editor) {
        if (this._focusedEditor !== editor) {
            this._focusedEditor = editor;
            this.logService.trace('alertFocusedEditor', editor);
            alertFocusedEditor(editor);
        }
    }
}
exports.MergeEditorInput = MergeEditorInput;
MergeEditorInput.ID = 'mergeEditor.Input';
function alertFocusedEditor(editor) {
    switch (editor) {
        case 'input1':
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mergeEditor.input1', "Incoming, Left Input"));
            break;
        case 'input2':
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mergeEditor.input2', "Current, Right Input"));
            break;
        case 'result':
            (0, aria_js_1.alert)((0, nls_js_1.localize)('mergeEditor.result', "Merge Result"));
            break;
    }
}
