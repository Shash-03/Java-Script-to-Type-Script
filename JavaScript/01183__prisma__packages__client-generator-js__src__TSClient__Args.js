"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArgsTypeBuilder = void 0;
const ts = __importStar(require("@prisma/ts-builders"));
const utils_1 = require("../utils");
const helpers_1 = require("./helpers");
const Input_1 = require("./Input");
class ArgsTypeBuilder {
    constructor(type, context, action) {
        this.type = type;
        this.context = context;
        this.action = action;
        this.hasDefaultName = true;
        this.moduleExport = ts
            .moduleExport(ts.typeDeclaration((0, utils_1.getModelArgName)(type.name, action), ts.objectType()).addGenericParameter(utils_1.extArgsParam))
            .setDocComment(ts.docComment(`${type.name} ${action ?? 'without action'}`));
    }
    addProperty(prop) {
        this.moduleExport.declaration.type.add(prop);
    }
    addSchemaArgs(args) {
        for (const arg of args) {
            const inputField = (0, Input_1.buildInputField)(arg, this.context);
            const docComment = (0, helpers_1.getArgFieldJSDoc)(this.type, this.action, arg);
            if (docComment) {
                inputField.setDocComment(ts.docComment(docComment));
            }
            this.addProperty(inputField);
        }
        return this;
    }
    addSelectArg(selectTypeName = (0, utils_1.getSelectName)(this.type.name)) {
        this.addProperty(ts
            .property('select', ts.unionType([ts.namedType(selectTypeName).addGenericArgument(utils_1.extArgsParam.toArgument()), ts.nullType]))
            .optional()
            .setDocComment(ts.docComment(`Select specific fields to fetch from the ${this.type.name}`)));
        return this;
    }
    addIncludeArgIfHasRelations(includeTypeName = (0, utils_1.getIncludeName)(this.type.name), type = this.type) {
        const hasRelationField = type.fields.some((f) => f.outputType.location === 'outputObjectTypes');
        if (!hasRelationField) {
            return this;
        }
        this.addProperty(ts
            .property('include', ts.unionType([ts.namedType(includeTypeName).addGenericArgument(utils_1.extArgsParam.toArgument()), ts.nullType]))
            .optional()
            .setDocComment(ts.docComment('Choose, which related nodes to fetch as well')));
        return this;
    }
    addOmitArg() {
        this.addProperty(ts
            .property('omit', ts.unionType([
            ts.namedType((0, utils_1.getOmitName)(this.type.name)).addGenericArgument(utils_1.extArgsParam.toArgument()),
            ts.nullType,
        ]))
            .optional()
            .setDocComment(ts.docComment(`Omit specific fields from the ${this.type.name}`)));
        return this;
    }
    setGeneratedName(name) {
        this.hasDefaultName = false;
        this.moduleExport.declaration.setName(name);
        return this;
    }
    setComment(comment) {
        this.moduleExport.setDocComment(ts.docComment(comment));
        return this;
    }
    createExport() {
        return this.moduleExport;
    }
}
exports.ArgsTypeBuilder = ArgsTypeBuilder;
