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
exports.getInputType = getInputType;
exports.getOutputType = getOutputType;
const internals_1 = require("@prisma/internals");
const ts = __importStar(require("@prisma/ts-builders"));
const decimal = ts.namedType('$runtime.Decimal');
const uint8Array = ts.namedType('$runtime.Bytes');
const date = ts.namedType('Date');
const inputJsonValue = ts.namedType('$runtime.InputJsonObject');
const jsonValue = ts.namedType('$runtime.JsonValue');
const bigintIn = ts.unionType([ts.numberType, ts.bigintType]);
const decimalIn = ts.unionType([ts.numberType, decimal]);
const typeMappings = {
    unknown: ts.unknownType,
    string: ts.stringType,
    int: ts.numberType,
    bigint: {
        in: bigintIn,
        out: ts.bigintType,
    },
    decimal: {
        in: decimalIn,
        out: decimal,
    },
    float: ts.numberType,
    double: ts.numberType,
    enum: ts.stringType, // TODO:
    bytes: uint8Array,
    bool: ts.booleanType,
    char: ts.stringType,
    json: {
        in: inputJsonValue,
        out: jsonValue,
    },
    xml: ts.stringType,
    uuid: ts.stringType,
    date: date,
    datetime: date,
    time: date,
    null: ts.nullType,
    'int-array': ts.array(ts.numberType),
    'string-array': ts.array(ts.stringType),
    'json-array': {
        in: ts.array(inputJsonValue),
        out: ts.array(jsonValue),
    },
    'uuid-array': ts.array(ts.stringType),
    'xml-array': ts.array(ts.stringType),
    'bigint-array': {
        in: ts.array(bigintIn),
        out: ts.array(ts.bigintType),
    },
    'float-array': ts.array(ts.numberType),
    'double-array': ts.array(ts.numberType),
    'char-array': ts.array(ts.stringType),
    'bytes-array': ts.array(uint8Array),
    'bool-array': ts.array(ts.booleanType),
    'date-array': ts.array(date),
    'time-array': ts.array(date),
    'datetime-array': ts.array(date),
    'decimal-array': {
        in: ts.array(decimalIn),
        out: ts.array(decimal),
    },
};
function getInputType(introspectionType, nullable, enums) {
    const inn = getMappingConfig(introspectionType, enums).in;
    if (!nullable) {
        return inn;
    }
    else {
        return new ts.UnionType(inn).addVariant(ts.nullType);
    }
}
function getOutputType(introspectionType, nullable, enums) {
    const out = getMappingConfig(introspectionType, enums).out;
    if (!nullable) {
        return out;
    }
    else {
        return new ts.UnionType(out).addVariant(ts.nullType);
    }
}
function getMappingConfig(introspectionType, enums) {
    const config = typeMappings[introspectionType];
    if (!config) {
        if (enums.hasEnum(introspectionType)) {
            const type = getEnumType(introspectionType);
            return { in: type, out: type };
        }
        throw new Error('Unknown type');
    }
    if (config instanceof ts.TypeBuilder) {
        return { in: config, out: config };
    }
    return config;
}
function getEnumType(name) {
    if ((0, internals_1.isValidJsIdentifier)(name)) {
        return ts.namedType(`$DbEnums.${name}`);
    }
    return ts.namedType('$DbEnums').subKey(name);
}
