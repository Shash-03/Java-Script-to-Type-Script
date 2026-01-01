"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiffEditorInputSerializer = exports.DiffEditorInput = void 0;
const nls_js_1 = require("../../../nls.js");
const sideBySideEditorInput_js_1 = require("./sideBySideEditorInput.js");
const editor_js_1 = require("../editor.js");
const textEditorModel_js_1 = require("./textEditorModel.js");
const diffEditorModel_js_1 = require("./diffEditorModel.js");
const textDiffEditorModel_js_1 = require("./textDiffEditorModel.js");
const labels_js_1 = require("../../../base/common/labels.js");
const editor_js_2 = require("../../../platform/editor/common/editor.js");
/**
 * The base editor input for the diff editor. It is made up of two editor inputs, the original version
 * and the modified version.
 */
class DiffEditorInput extends sideBySideEditorInput_js_1.SideBySideEditorInput {
    get typeId() {
        return DiffEditorInput.ID;
    }
    get editorId() {
        return this.modified.editorId === this.original.editorId ? this.modified.editorId : undefined;
    }
    get capabilities() {
        let capabilities = super.capabilities;
        // Force description capability depends on labels
        if (this.labels.forceDescription) {
            capabilities |= editor_js_1.EditorInputCapabilities.ForceDescription;
        }
        return capabilities;
    }
    constructor(preferredName, preferredDescription, original, modified, forceOpenAsBinary, editorService) {
        super(preferredName, preferredDescription, original, modified, editorService);
        this.original = original;
        this.modified = modified;
        this.forceOpenAsBinary = forceOpenAsBinary;
        this.cachedModel = undefined;
        this.labels = this.computeLabels();
    }
    computeLabels() {
        // Name
        let name;
        let forceDescription = false;
        if (this.preferredName) {
            name = this.preferredName;
        }
        else {
            const originalName = this.original.getName();
            const modifiedName = this.modified.getName();
            name = (0, nls_js_1.localize)('sideBySideLabels', "{0} ↔ {1}", originalName, modifiedName);
            // Enforce description when the names are identical
            forceDescription = originalName === modifiedName;
        }
        // Description
        let shortDescription;
        let mediumDescription;
        let longDescription;
        if (this.preferredDescription) {
            shortDescription = this.preferredDescription;
            mediumDescription = this.preferredDescription;
            longDescription = this.preferredDescription;
        }
        else {
            shortDescription = this.computeLabel(this.original.getDescription(editor_js_1.Verbosity.SHORT), this.modified.getDescription(editor_js_1.Verbosity.SHORT));
            longDescription = this.computeLabel(this.original.getDescription(editor_js_1.Verbosity.LONG), this.modified.getDescription(editor_js_1.Verbosity.LONG));
            // Medium Description: try to be verbose by computing
            // a label that resembles the difference between the two
            const originalMediumDescription = this.original.getDescription(editor_js_1.Verbosity.MEDIUM);
            const modifiedMediumDescription = this.modified.getDescription(editor_js_1.Verbosity.MEDIUM);
            if ((typeof originalMediumDescription === 'string' && typeof modifiedMediumDescription === 'string') && // we can only `shorten` when both sides are strings...
                (originalMediumDescription || modifiedMediumDescription) // ...however never when both sides are empty strings
            ) {
                const [shortenedOriginalMediumDescription, shortenedModifiedMediumDescription] = (0, labels_js_1.shorten)([originalMediumDescription, modifiedMediumDescription]);
                mediumDescription = this.computeLabel(shortenedOriginalMediumDescription, shortenedModifiedMediumDescription);
            }
        }
        // Title
        let shortTitle = this.computeLabel(this.original.getTitle(editor_js_1.Verbosity.SHORT) ?? this.original.getName(), this.modified.getTitle(editor_js_1.Verbosity.SHORT) ?? this.modified.getName(), ' ↔ ');
        let mediumTitle = this.computeLabel(this.original.getTitle(editor_js_1.Verbosity.MEDIUM) ?? this.original.getName(), this.modified.getTitle(editor_js_1.Verbosity.MEDIUM) ?? this.modified.getName(), ' ↔ ');
        let longTitle = this.computeLabel(this.original.getTitle(editor_js_1.Verbosity.LONG) ?? this.original.getName(), this.modified.getTitle(editor_js_1.Verbosity.LONG) ?? this.modified.getName(), ' ↔ ');
        const preferredTitle = this.getPreferredTitle();
        if (preferredTitle) {
            shortTitle = `${preferredTitle} (${shortTitle})`;
            mediumTitle = `${preferredTitle} (${mediumTitle})`;
            longTitle = `${preferredTitle} (${longTitle})`;
        }
        return { name, shortDescription, mediumDescription, longDescription, forceDescription, shortTitle, mediumTitle, longTitle };
    }
    computeLabel(originalLabel, modifiedLabel, separator = ' - ') {
        if (!originalLabel || !modifiedLabel) {
            return undefined;
        }
        if (originalLabel === modifiedLabel) {
            return modifiedLabel;
        }
        return `${originalLabel}${separator}${modifiedLabel}`;
    }
    getName() {
        return this.labels.name;
    }
    getDescription(verbosity = editor_js_1.Verbosity.MEDIUM) {
        switch (verbosity) {
            case editor_js_1.Verbosity.SHORT:
                return this.labels.shortDescription;
            case editor_js_1.Verbosity.LONG:
                return this.labels.longDescription;
            case editor_js_1.Verbosity.MEDIUM:
            default:
                return this.labels.mediumDescription;
        }
    }
    getTitle(verbosity) {
        switch (verbosity) {
            case editor_js_1.Verbosity.SHORT:
                return this.labels.shortTitle;
            case editor_js_1.Verbosity.LONG:
                return this.labels.longTitle;
            default:
            case editor_js_1.Verbosity.MEDIUM:
                return this.labels.mediumTitle;
        }
    }
    async resolve() {
        // Create Model - we never reuse our cached model if refresh is true because we cannot
        // decide for the inputs within if the cached model can be reused or not. There may be
        // inputs that need to be loaded again and thus we always recreate the model and dispose
        // the previous one - if any.
        const resolvedModel = await this.createModel();
        this.cachedModel?.dispose();
        this.cachedModel = resolvedModel;
        return this.cachedModel;
    }
    prefersEditorPane(editorPanes) {
        if (this.forceOpenAsBinary) {
            return editorPanes.find(editorPane => editorPane.typeId === editor_js_1.BINARY_DIFF_EDITOR_ID);
        }
        return editorPanes.find(editorPane => editorPane.typeId === editor_js_1.TEXT_DIFF_EDITOR_ID);
    }
    async createModel() {
        // Join resolve call over two inputs and build diff editor model
        const [originalEditorModel, modifiedEditorModel] = await Promise.all([
            this.original.resolve(),
            this.modified.resolve()
        ]);
        // If both are text models, return textdiffeditor model
        if (modifiedEditorModel instanceof textEditorModel_js_1.BaseTextEditorModel && originalEditorModel instanceof textEditorModel_js_1.BaseTextEditorModel) {
            return new textDiffEditorModel_js_1.TextDiffEditorModel(originalEditorModel, modifiedEditorModel);
        }
        // Otherwise return normal diff model
        return new diffEditorModel_js_1.DiffEditorModel((0, editor_js_2.isResolvedEditorModel)(originalEditorModel) ? originalEditorModel : undefined, (0, editor_js_2.isResolvedEditorModel)(modifiedEditorModel) ? modifiedEditorModel : undefined);
    }
    toUntyped(options) {
        const untyped = super.toUntyped(options);
        if (untyped) {
            return {
                ...untyped,
                modified: untyped.primary,
                original: untyped.secondary
            };
        }
        return undefined;
    }
    matches(otherInput) {
        if (this === otherInput) {
            return true;
        }
        if (otherInput instanceof DiffEditorInput) {
            return this.modified.matches(otherInput.modified) && this.original.matches(otherInput.original) && otherInput.forceOpenAsBinary === this.forceOpenAsBinary;
        }
        if ((0, editor_js_1.isResourceDiffEditorInput)(otherInput)) {
            return this.modified.matches(otherInput.modified) && this.original.matches(otherInput.original);
        }
        return false;
    }
    dispose() {
        // Free the diff editor model but do not propagate the dispose() call to the two inputs
        // We never created the two inputs (original and modified) so we can not dispose
        // them without sideeffects.
        if (this.cachedModel) {
            this.cachedModel.dispose();
            this.cachedModel = undefined;
        }
        super.dispose();
    }
}
exports.DiffEditorInput = DiffEditorInput;
DiffEditorInput.ID = 'workbench.editors.diffEditorInput';
class DiffEditorInputSerializer extends sideBySideEditorInput_js_1.AbstractSideBySideEditorInputSerializer {
    createEditorInput(instantiationService, name, description, secondaryInput, primaryInput) {
        return instantiationService.createInstance(DiffEditorInput, name, description, secondaryInput, primaryInput, undefined);
    }
}
exports.DiffEditorInputSerializer = DiffEditorInputSerializer;
