"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapColumnType = mapColumnType;
exports.mapIsolationLevel = mapIsolationLevel;
exports.mapArg = mapArg;
exports.mapRow = mapRow;
const driver_adapter_utils_1 = require("@prisma/driver-adapter-utils");
const mssql_1 = __importDefault(require("mssql"));
function mapColumnType(col) {
    switch (col.type) {
        case mssql_1.default.VarChar:
        case mssql_1.default.Char:
        case mssql_1.default.NVarChar:
        case mssql_1.default.NChar:
        case mssql_1.default.Text:
        case mssql_1.default.NText:
        case mssql_1.default.Xml:
            return driver_adapter_utils_1.ColumnTypeEnum.Text;
        case mssql_1.default.Bit:
            return driver_adapter_utils_1.ColumnTypeEnum.Boolean;
        case mssql_1.default.TinyInt:
        case mssql_1.default.SmallInt:
        case mssql_1.default.Int:
            return driver_adapter_utils_1.ColumnTypeEnum.Int32;
        case mssql_1.default.BigInt:
            return driver_adapter_utils_1.ColumnTypeEnum.Int64;
        case mssql_1.default.DateTime2:
        case mssql_1.default.SmallDateTime:
        case mssql_1.default.DateTime:
        case mssql_1.default.DateTimeOffset:
            return driver_adapter_utils_1.ColumnTypeEnum.DateTime;
        case mssql_1.default.Real:
            return driver_adapter_utils_1.ColumnTypeEnum.Float;
        case mssql_1.default.Float:
        case mssql_1.default.Money:
        case mssql_1.default.SmallMoney:
            return driver_adapter_utils_1.ColumnTypeEnum.Double;
        case mssql_1.default.UniqueIdentifier:
            return driver_adapter_utils_1.ColumnTypeEnum.Uuid;
        case mssql_1.default.Decimal:
        case mssql_1.default.Numeric:
            return driver_adapter_utils_1.ColumnTypeEnum.Numeric;
        case mssql_1.default.Date:
            return driver_adapter_utils_1.ColumnTypeEnum.Date;
        case mssql_1.default.Time:
            return driver_adapter_utils_1.ColumnTypeEnum.Time;
        case mssql_1.default.VarBinary:
        case mssql_1.default.Binary:
        case mssql_1.default.Image:
            return driver_adapter_utils_1.ColumnTypeEnum.Bytes;
        default:
            throw new driver_adapter_utils_1.DriverAdapterError({
                kind: 'UnsupportedNativeDataType',
                type: col['udt']?.name ?? 'N/A',
            });
    }
}
function mapIsolationLevel(level) {
    switch (level) {
        case 'READ COMMITTED':
            return mssql_1.default.ISOLATION_LEVEL.READ_COMMITTED;
        case 'READ UNCOMMITTED':
            return mssql_1.default.ISOLATION_LEVEL.READ_UNCOMMITTED;
        case 'REPEATABLE READ':
            return mssql_1.default.ISOLATION_LEVEL.REPEATABLE_READ;
        case 'SERIALIZABLE':
            return mssql_1.default.ISOLATION_LEVEL.SERIALIZABLE;
        case 'SNAPSHOT':
            return mssql_1.default.ISOLATION_LEVEL.SNAPSHOT;
        default:
            throw new driver_adapter_utils_1.DriverAdapterError({
                kind: 'InvalidIsolationLevel',
                level,
            });
    }
}
function mapArg(arg, argType) {
    if (arg === null) {
        return null;
    }
    if (typeof arg === 'string' && argType.scalarType === 'bigint') {
        arg = BigInt(arg);
    }
    if (typeof arg === 'bigint') {
        if (arg >= BigInt(Number.MIN_SAFE_INTEGER) && arg <= BigInt(Number.MAX_SAFE_INTEGER)) {
            return Number(arg);
        }
        return arg.toString();
    }
    if (typeof arg === 'string' && argType.scalarType === 'datetime') {
        arg = new Date(arg);
    }
    if (arg instanceof Date) {
        switch (argType.dbType) {
            case 'TIME':
                return formatTime(arg);
            case 'DATE':
                return formatDate(arg);
            default:
                return formatDateTime(arg);
        }
    }
    if (typeof arg === 'string' && argType.scalarType === 'bytes') {
        return Buffer.from(arg, 'base64');
    }
    if (ArrayBuffer.isView(arg)) {
        return Buffer.from(arg.buffer, arg.byteOffset, arg.byteLength);
    }
    return arg;
}
function mapRow(row, columns) {
    return row.map((value, i) => {
        const type = columns?.[i]?.type;
        if (value instanceof Date) {
            if (type === mssql_1.default.Time) {
                return value.toISOString().split('T')[1].replace('Z', '');
            }
            return value.toISOString();
        }
        if (typeof value === 'number' && type === mssql_1.default.Real) {
            // The driver can return float values as doubles that are equal to the original
            // values when compared with 32-bit precision, but not when 64-bit precision is
            // used. This leads to comparisons failures with the original value in JavaScript.
            // We attempt to represent the number accurately as a double by finding a
            // number with up to 9 decimal places that is equal to the original value.
            for (let digits = 7; digits <= 9; digits++) {
                const parsed = Number.parseFloat(value.toPrecision(digits));
                if (value === new Float32Array([parsed])[0]) {
                    return parsed;
                }
            }
            // If no suitable precision is found, return the value as is.
            return value;
        }
        // Using lower case to make it consistent with the driver in prisma-engines.
        if (typeof value === 'string' && type === mssql_1.default.UniqueIdentifier) {
            return value.toLowerCase();
        }
        if (typeof value === 'boolean' && type === mssql_1.default.Bit) {
            return value ? 1 : 0;
        }
        return value;
    });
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
