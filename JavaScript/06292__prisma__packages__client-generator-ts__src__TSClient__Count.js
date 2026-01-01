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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Count = void 0;
const client_common_1 = require("@prisma/client-common");
const ts = __importStar(require("@prisma/ts-builders"));
const indent_string_1 = __importDefault(require("indent-string"));
const utils_1 = require("../utils");
const Args_1 = require("./Args");
const constants_1 = require("./constants");
const Output_1 = require("./Output");
class Count {
    constructor(type, context) {
        this.type = type;
        this.context = context;
    }
    get argsTypes() {
        const argsTypes = [];
        argsTypes.push(new Args_1.ArgsTypeBuilder(this.type, this.context).addSelectArg().addIncludeArgIfHasRelations().createExport());
        for (const field of this.type.fields) {
            if (field.args.length > 0) {
                argsTypes.push(new Args_1.ArgsTypeBuilder(this.type, this.context)
                    .addSchemaArgs(field.args)
                    .setGeneratedName(getCountArgsType(this.type.name, field.name))
                    .createExport());
            }
        }
        return argsTypes;
    }
    toTS() {
        const { type } = this;
        const { name } = type;
        const outputType = (0, Output_1.buildOutputType)(type);
        return `
/**
 * Count Type ${name}
 */

${ts.stringify(outputType)}

export type ${(0, utils_1.getSelectName)(name)}<ExtArgs extends runtime.Types.Extensions.InternalArgs = runtime.Types.Extensions.DefaultArgs> = {
${(0, indent_string_1.default)(type.fields
            .map((field) => {
            const types = ['boolean'];
            if (field.outputType.location === 'outputObjectTypes') {
                types.push((0, utils_1.getFieldArgName)(field, this.type.name));
            }
            // TODO: what should happen if both args and output types are present?
            // Right new, they both will be part of the union, but is it correct?
            if (field.args.length > 0) {
                types.push(getCountArgsType(name, field.name));
            }
            return `${field.name}?: ${types.join(' | ')}`;
        })
            .join('\n'), constants_1.TAB_SIZE)}
}

${this.argsTypes.map((typeExport) => ts.stringify(typeExport)).join('\n\n')}
`;
    }
}
exports.Count = Count;
function getCountArgsType(typeName, fieldName) {
    return `${typeName}Count${(0, client_common_1.capitalize)(fieldName)}Args`;
}
