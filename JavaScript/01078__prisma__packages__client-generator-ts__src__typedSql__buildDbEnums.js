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
exports.DbEnumsList = void 0;
exports.buildDbEnums = buildDbEnums;
exports.queryUsesEnums = queryUsesEnums;
const internals_1 = require("@prisma/internals");
const ts = __importStar(require("@prisma/ts-builders"));
class DbEnumsList {
    constructor(enums) {
        this.enums = enums.map((dmmfEnum) => ({
            name: dmmfEnum.dbName ?? dmmfEnum.name,
            values: dmmfEnum.values.map((dmmfValue) => dmmfValue.dbName ?? dmmfValue.name),
        }));
    }
    isEmpty() {
        return this.enums.length === 0;
    }
    hasEnum(name) {
        return Boolean(this.enums.find((dbEnum) => dbEnum.name === name));
    }
    *validJsIdentifiers() {
        for (const dbEnum of this.enums) {
            if ((0, internals_1.isValidJsIdentifier)(dbEnum.name)) {
                yield dbEnum;
            }
        }
    }
    *invalidJsIdentifiers() {
        for (const dbEnum of this.enums) {
            if (!(0, internals_1.isValidJsIdentifier)(dbEnum.name)) {
                yield dbEnum;
            }
        }
    }
}
exports.DbEnumsList = DbEnumsList;
function buildDbEnums(list) {
    const file = ts.file();
    const iface = ts.interfaceDeclaration('$DbEnums');
    for (const dbEnum of list.enums) {
        iface.add(ts.property(dbEnum.name, enumToUnion(dbEnum)));
    }
    file.add(ts.moduleExport(iface));
    return ts.stringify(file);
}
function enumToUnion(dbEnum) {
    return ts.unionType(dbEnum.values.map(ts.stringLiteral));
}
function queryUsesEnums(query, enums) {
    if (enums.isEmpty()) {
        return false;
    }
    return (query.parameters.some((param) => enums.hasEnum(param.typ)) ||
        query.resultColumns.some((column) => enums.hasEnum(column.typ)));
}
