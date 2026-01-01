"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DMMFHelper = void 0;
const client_common_1 = require("@prisma/client-common");
class DMMFHelper {
    constructor(document) {
        this.document = document;
    }
    get compositeNames() {
        return (this._compositeNames ?? (this._compositeNames = new Set(this.datamodel.types.map((t) => t.name))));
    }
    get inputTypesByName() {
        return (this._inputTypesByName ?? (this._inputTypesByName = this.buildInputTypesMap()));
    }
    get typeAndModelMap() {
        return (this._typeAndModelMap ?? (this._typeAndModelMap = this.buildTypeModelMap()));
    }
    get mappingsMap() {
        return (this._mappingsMap ?? (this._mappingsMap = this.buildMappingsMap()));
    }
    get outputTypeMap() {
        return (this._outputTypeMap ?? (this._outputTypeMap = this.buildMergedOutputTypeMap()));
    }
    get rootFieldMap() {
        return (this._rootFieldMap ?? (this._rootFieldMap = this.buildRootFieldMap()));
    }
    get datamodel() {
        return this.document.datamodel;
    }
    get mappings() {
        return this.document.mappings;
    }
    get schema() {
        return this.document.schema;
    }
    get inputObjectTypes() {
        return this.schema.inputObjectTypes;
    }
    get outputObjectTypes() {
        return this.schema.outputObjectTypes;
    }
    isComposite(modelOrTypeName) {
        return this.compositeNames.has(modelOrTypeName);
    }
    getOtherOperationNames() {
        return [
            Object.values(this.mappings.otherOperations.write),
            Object.values(this.mappings.otherOperations.read),
        ].flat();
    }
    hasEnumInNamespace(enumName, namespace) {
        return this.schema.enumTypes[namespace]?.find((schemaEnum) => schemaEnum.name === enumName) !== undefined;
    }
    resolveInputObjectType(ref) {
        return this.inputTypesByName.get(fullyQualifiedName(ref.type, ref.namespace));
    }
    resolveOutputObjectType(ref) {
        if (ref.location !== 'outputObjectTypes') {
            return undefined;
        }
        return this.outputObjectTypes[ref.namespace ?? 'prisma'].find((outputObject) => outputObject.name === ref.type);
    }
    buildModelMap() {
        return (0, client_common_1.keyBy)(this.datamodel.models, 'name');
    }
    buildTypeMap() {
        return (0, client_common_1.keyBy)(this.datamodel.types, 'name');
    }
    buildTypeModelMap() {
        return { ...this.buildTypeMap(), ...this.buildModelMap() };
    }
    buildMappingsMap() {
        return (0, client_common_1.keyBy)(this.mappings.modelOperations, 'model');
    }
    buildMergedOutputTypeMap() {
        if (!this.schema.outputObjectTypes.prisma) {
            return {
                model: (0, client_common_1.keyBy)(this.schema.outputObjectTypes.model, 'name'),
                prisma: (0, client_common_1.keyBy)([], 'name'),
            };
        }
        return {
            model: (0, client_common_1.keyBy)(this.schema.outputObjectTypes.model, 'name'),
            prisma: (0, client_common_1.keyBy)(this.schema.outputObjectTypes.prisma, 'name'),
        };
    }
    buildRootFieldMap() {
        return {
            ...(0, client_common_1.keyBy)(this.outputTypeMap.prisma.Query.fields, 'name'),
            ...(0, client_common_1.keyBy)(this.outputTypeMap.prisma.Mutation.fields, 'name'),
        };
    }
    buildInputTypesMap() {
        const result = new Map();
        for (const type of this.inputObjectTypes.prisma ?? []) {
            result.set(fullyQualifiedName(type.name, 'prisma'), type);
        }
        if (!this.inputObjectTypes.model) {
            return result;
        }
        for (const type of this.inputObjectTypes.model) {
            result.set(fullyQualifiedName(type.name, 'model'), type);
        }
        return result;
    }
}
exports.DMMFHelper = DMMFHelper;
function fullyQualifiedName(typeName, namespace) {
    if (namespace) {
        return `${namespace}.${typeName}`;
    }
    return typeName;
}
