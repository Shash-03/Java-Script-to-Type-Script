"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cast = void 0;
exports.fieldToColumnType = fieldToColumnType;
exports.mapArg = mapArg;
const database_1 = require("@planetscale/database");
const driver_adapter_utils_1 = require("@prisma/driver-adapter-utils");
const text_1 = require("./text");
/**
 * This is a simplification of quaint's value inference logic. Take a look at quaint's conversion.rs
 * module to see how other attributes of the field packet such as the field length are used to infer
 * the correct quaint::Value variant.
 */
function fieldToColumnType(field) {
    switch (field) {
        case 'INT8':
        case 'UINT8':
        case 'INT16':
        case 'UINT16':
        case 'INT24':
        case 'UINT24':
        case 'INT32':
        case 'YEAR':
            return driver_adapter_utils_1.ColumnTypeEnum.Int32;
        case 'UINT32':
        case 'INT64':
        case 'UINT64':
            return driver_adapter_utils_1.ColumnTypeEnum.Int64;
        case 'FLOAT32':
            return driver_adapter_utils_1.ColumnTypeEnum.Float;
        case 'FLOAT64':
            return driver_adapter_utils_1.ColumnTypeEnum.Double;
        case 'TIMESTAMP':
        case 'DATETIME':
            return driver_adapter_utils_1.ColumnTypeEnum.DateTime;
        case 'DATE':
            return driver_adapter_utils_1.ColumnTypeEnum.Date;
        case 'TIME':
            return driver_adapter_utils_1.ColumnTypeEnum.Time;
        case 'DECIMAL':
            return driver_adapter_utils_1.ColumnTypeEnum.Numeric;
        case 'CHAR':
        case 'TEXT':
        case 'VARCHAR':
            return driver_adapter_utils_1.ColumnTypeEnum.Text;
        case 'ENUM':
            return driver_adapter_utils_1.ColumnTypeEnum.Enum;
        case 'JSON':
            return driver_adapter_utils_1.ColumnTypeEnum.Json;
        case 'BLOB':
        case 'BINARY':
        case 'VARBINARY':
        case 'BIT':
        case 'BITNUM':
        case 'HEXNUM':
        case 'HEXVAL':
        case 'GEOMETRY':
            return driver_adapter_utils_1.ColumnTypeEnum.Bytes;
        case 'NULL':
            // Fall back to Int32 for consistency with quaint.
            return driver_adapter_utils_1.ColumnTypeEnum.Int32;
        default:
            throw new Error(`Unsupported column type: ${field}`);
    }
}
const cast = (field, value) => {
    if (field.type === 'JSON') {
        return typeof value === 'string' && value.length ? (0, text_1.decodeUtf8)(value) : value;
    }
    return (0, database_1.cast)(field, value);
};
exports.cast = cast;
function mapArg(arg, argType) {
    if (arg === null) {
        return null;
    }
    if (typeof arg === 'string' && argType.scalarType === 'bigint') {
        return BigInt(arg);
    }
    if (argType.scalarType === 'datetime' && typeof arg === 'string') {
        arg = new Date(arg);
    }
    if (arg instanceof Date) {
        switch (argType.dbType) {
            case 'TIME':
            case 'TIME2':
                return formatTime(arg);
            case 'DATE':
            case 'NEWDATE':
                return formatDate(arg);
            default:
                return formatDateTime(arg);
        }
    }
    if (typeof arg === 'string' && argType.scalarType === 'bytes') {
        return Buffer.from(arg, 'base64');
    }
    return arg;
}
function formatDateTime(date) {
    const pad = (n, z = 2) => String(n).padStart(z, '0');
    const ms = date.getUTCMilliseconds();
    return (pad(date.getUTCFullYear(), 4) +
        '-' +
        pad(date.getUTCMonth() + 1) +
        '-' +
        pad(date.getUTCDate()) +
        ' ' +
        pad(date.getUTCHours()) +
        ':' +
        pad(date.getUTCMinutes()) +
        ':' +
        pad(date.getUTCSeconds()) +
        (ms ? '.' + String(ms).padStart(3, '0') : ''));
}
function formatDate(date) {
    const pad = (n, z = 2) => String(n).padStart(z, '0');
    return pad(date.getUTCFullYear(), 4) + '-' + pad(date.getUTCMonth() + 1) + '-' + pad(date.getUTCDate());
}
function formatTime(date) {
    const pad = (n, z = 2) => String(n).padStart(z, '0');
    const ms = date.getUTCMilliseconds();
    return (pad(date.getUTCHours()) +
        ':' +
        pad(date.getUTCMinutes()) +
        ':' +
        pad(date.getUTCSeconds()) +
        (ms ? '.' + String(ms).padStart(3, '0') : ''));
}
