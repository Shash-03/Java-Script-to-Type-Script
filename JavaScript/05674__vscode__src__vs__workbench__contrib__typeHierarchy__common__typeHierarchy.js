"use strict";
/*---------------------------------------------------------------------------------------------
 *  Copyright (c) Microsoft Corporation. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/
Object.defineProperty(exports, "__esModule", { value: true });
exports.TypeHierarchyModel = exports.TypeHierarchyProviderRegistry = void 0;
const range_js_1 = require("../../../../editor/common/core/range.js");
const cancellation_js_1 = require("../../../../base/common/cancellation.js");
const languageFeatureRegistry_js_1 = require("../../../../editor/common/languageFeatureRegistry.js");
const uri_js_1 = require("../../../../base/common/uri.js");
const position_js_1 = require("../../../../editor/common/core/position.js");
const arrays_js_1 = require("../../../../base/common/arrays.js");
const errors_js_1 = require("../../../../base/common/errors.js");
const lifecycle_js_1 = require("../../../../base/common/lifecycle.js");
const commands_js_1 = require("../../../../platform/commands/common/commands.js");
const types_js_1 = require("../../../../base/common/types.js");
const model_js_1 = require("../../../../editor/common/services/model.js");
const resolverService_js_1 = require("../../../../editor/common/services/resolverService.js");
exports.TypeHierarchyProviderRegistry = new languageFeatureRegistry_js_1.LanguageFeatureRegistry();
class TypeHierarchyModel {
    static async create(model, position, token) {
        const [provider] = exports.TypeHierarchyProviderRegistry.ordered(model);
        if (!provider) {
            return undefined;
        }
        const session = await provider.prepareTypeHierarchy(model, position, token);
        if (!session) {
            return undefined;
        }
        return new TypeHierarchyModel(session.roots.reduce((p, c) => p + c._sessionId, ''), provider, session.roots, new lifecycle_js_1.RefCountedDisposable(session));
    }
    constructor(id, provider, roots, ref) {
        this.id = id;
        this.provider = provider;
        this.roots = roots;
        this.ref = ref;
        this.root = roots[0];
    }
    dispose() {
        this.ref.release();
    }
    fork(item) {
        const that = this;
        return new class extends TypeHierarchyModel {
            constructor() {
                super(that.id, that.provider, [item], that.ref.acquire());
            }
        };
    }
    async provideSupertypes(item, token) {
        try {
            const result = await this.provider.provideSupertypes(item, token);
            if ((0, arrays_js_1.isNonEmptyArray)(result)) {
                return result;
            }
        }
        catch (e) {
            (0, errors_js_1.onUnexpectedExternalError)(e);
        }
        return [];
    }
    async provideSubtypes(item, token) {
        try {
            const result = await this.provider.provideSubtypes(item, token);
            if ((0, arrays_js_1.isNonEmptyArray)(result)) {
                return result;
            }
        }
        catch (e) {
            (0, errors_js_1.onUnexpectedExternalError)(e);
        }
        return [];
    }
}
exports.TypeHierarchyModel = TypeHierarchyModel;
// --- API command support
const _models = new Map();
commands_js_1.CommandsRegistry.registerCommand('_executePrepareTypeHierarchy', async (accessor, ...args) => {
    const [resource, position] = args;
    (0, types_js_1.assertType)(uri_js_1.URI.isUri(resource));
    (0, types_js_1.assertType)(position_js_1.Position.isIPosition(position));
    const modelService = accessor.get(model_js_1.IModelService);
    let textModel = modelService.getModel(resource);
    let textModelReference;
    if (!textModel) {
        const textModelService = accessor.get(resolverService_js_1.ITextModelService);
        const result = await textModelService.createModelReference(resource);
        textModel = result.object.textEditorModel;
        textModelReference = result;
    }
    try {
        const model = await TypeHierarchyModel.create(textModel, position, cancellation_js_1.CancellationToken.None);
        if (!model) {
            return [];
        }
        _models.forEach((value, key, map) => {
            if (map.size > 10) {
                value.dispose();
                _models.delete(key);
            }
        });
        for (const root of model.roots) {
            _models.set(root._sessionId, model);
        }
        return model.roots;
    }
    finally {
        textModelReference?.dispose();
    }
});
function isTypeHierarchyItemDto(obj) {
    const item = obj;
    return typeof obj === 'object'
        && typeof item.name === 'string'
        && typeof item.kind === 'number'
        && uri_js_1.URI.isUri(item.uri)
        && range_js_1.Range.isIRange(item.range)
        && range_js_1.Range.isIRange(item.selectionRange);
}
commands_js_1.CommandsRegistry.registerCommand('_executeProvideSupertypes', async (_accessor, ...args) => {
    const [item] = args;
    (0, types_js_1.assertType)(isTypeHierarchyItemDto(item));
    // find model
    const model = _models.get(item._sessionId);
    if (!model) {
        return [];
    }
    return model.provideSupertypes(item, cancellation_js_1.CancellationToken.None);
});
commands_js_1.CommandsRegistry.registerCommand('_executeProvideSubtypes', async (_accessor, ...args) => {
    const [item] = args;
    (0, types_js_1.assertType)(isTypeHierarchyItemDto(item));
    // find model
    const model = _models.get(item._sessionId);
    if (!model) {
        return [];
    }
    return model.provideSubtypes(item, cancellation_js_1.CancellationToken.None);
});
