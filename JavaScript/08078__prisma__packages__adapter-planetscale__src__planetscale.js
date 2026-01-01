"use strict";
/* eslint-disable @typescript-eslint/require-await */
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
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var _PlanetScaleTransaction_mutex, _PrismaPlanetScaleAdapterFactory_config, _PrismaPlanetScaleAdapterFactory_client;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaPlanetScaleAdapterFactory = exports.PrismaPlanetScaleAdapter = void 0;
// default import does not work correctly for JS values inside,
// i.e. client
const planetScale = __importStar(require("@planetscale/database"));
const driver_adapter_utils_1 = require("@prisma/driver-adapter-utils");
const async_mutex_1 = require("async-mutex");
const package_json_1 = require("../package.json");
const conversion_1 = require("./conversion");
const deferred_1 = require("./deferred");
const errors_1 = require("./errors");
const debug = (0, driver_adapter_utils_1.Debug)('prisma:driver-adapter:planetscale');
class RollbackError extends Error {
    constructor() {
        super('ROLLBACK');
        this.name = 'RollbackError';
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, RollbackError);
        }
    }
}
class PlanetScaleQueryable {
    constructor(client) {
        this.client = client;
        this.provider = 'mysql';
        this.adapterName = package_json_1.name;
    }
    /**
     * Execute a query given as SQL, interpolating the given parameters.
     */
    async queryRaw(query) {
        const tag = '[js::query_raw]';
        debug(`${tag} %O`, query);
        const { fields, insertId: lastInsertId, rows } = await this.performIO(query);
        const columns = fields.map((field) => field.name);
        return {
            columnNames: columns,
            columnTypes: fields.map((field) => (0, conversion_1.fieldToColumnType)(field.type)),
            rows: rows,
            lastInsertId,
        };
    }
    /**
     * Execute a query given as SQL, interpolating the given parameters and
     * returning the number of affected rows.
     * Note: Queryable expects a u64, but napi.rs only supports u32.
     */
    async executeRaw(query) {
        const tag = '[js::execute_raw]';
        debug(`${tag} %O`, query);
        return (await this.performIO(query)).rowsAffected;
    }
    /**
     * Run a query against the database, returning the result set.
     * Should the query fail due to a connection error, the connection is
     * marked as unhealthy.
     */
    async performIO(query) {
        const { sql, args } = query;
        try {
            const result = await this.client.execute(sql, args.map((arg, i) => (0, conversion_1.mapArg)(arg, query.argTypes[i])), {
                as: 'array',
                cast: conversion_1.cast,
            });
            return result;
        }
        catch (e) {
            const error = e;
            onError(error);
        }
    }
}
function onError(error) {
    if (error.name === 'DatabaseError') {
        const parsed = parseErrorMessage(error.message);
        if (parsed) {
            throw new driver_adapter_utils_1.DriverAdapterError((0, errors_1.convertDriverError)(parsed));
        }
    }
    debug('Error in performIO: %O', error);
    throw error;
}
function parseErrorMessage(error) {
    const regex = /^(.*) \(errno (\d+)\) \(sqlstate ([A-Z0-9]+)\)/;
    let match = null;
    while (true) {
        const result = error.match(regex);
        if (result === null) {
            break;
        }
        // Try again with the rest of the error message. The driver can return multiple
        // concatenated error messages.
        match = result;
        error = match[1];
    }
    if (match !== null) {
        const [, message, codeAsString, sqlstate] = match;
        const code = Number.parseInt(codeAsString, 10);
        return {
            message,
            code,
            state: sqlstate,
        };
    }
    else {
        return undefined;
    }
}
class PlanetScaleTransaction extends PlanetScaleQueryable {
    constructor(tx, options, txDeferred, txResultPromise) {
        super(tx);
        this.options = options;
        this.txDeferred = txDeferred;
        this.txResultPromise = txResultPromise;
        // The PlanetScale connection objects are not meant to be used concurrently,
        // so we override the `performIO` method to synchronize access to it with a mutex.
        // See: https://github.com/mattrobenolt/ps-http-sim/issues/7
        _PlanetScaleTransaction_mutex.set(this, new async_mutex_1.Mutex());
    }
    async performIO(query) {
        const release = await __classPrivateFieldGet(this, _PlanetScaleTransaction_mutex, "f").acquire();
        try {
            return await super.performIO(query);
        }
        catch (e) {
            onError(e);
        }
        finally {
            release();
        }
    }
    async commit() {
        debug(`[js::commit]`);
        this.txDeferred.resolve();
        return await this.txResultPromise;
    }
    async rollback() {
        debug(`[js::rollback]`);
        this.txDeferred.reject(new RollbackError());
        return await this.txResultPromise;
    }
}
_PlanetScaleTransaction_mutex = new WeakMap();
class PrismaPlanetScaleAdapter extends PlanetScaleQueryable {
    constructor(client) {
        super(client);
    }
    executeScript(_script) {
        throw new Error('Not implemented yet');
    }
    getConnectionInfo() {
        const url = this.client.connection()['url'];
        const dbName = new URL(url).pathname.slice(1); /* slice out forward slash */
        return {
            schemaName: dbName || undefined, // If `dbName` is an empty string, do not set a schema name
            supportsRelationJoins: true,
        };
    }
    async startTransaction(isolationLevel) {
        const options = {
            usePhantomQuery: true,
        };
        const tag = '[js::startTransaction]';
        debug('%s options: %O', tag, options);
        const conn = this.client.connection();
        if (isolationLevel) {
            await conn.execute(`SET TRANSACTION ISOLATION LEVEL ${isolationLevel}`).catch((error) => onError(error));
        }
        return this.startTransactionInner(conn, options);
    }
    async startTransactionInner(conn, options) {
        return new Promise((resolve, reject) => {
            const txResultPromise = conn
                .transaction(async (tx) => {
                const [txDeferred, deferredPromise] = (0, deferred_1.createDeferred)();
                const txWrapper = new PlanetScaleTransaction(tx, options, txDeferred, txResultPromise);
                resolve(txWrapper);
                return deferredPromise;
            })
                .catch((error) => {
                // Rollback error is ignored (so that tx.rollback() won't crash)
                // any other error is legit and is re-thrown
                if (!(error instanceof RollbackError)) {
                    return reject(error);
                }
                return undefined;
            });
        });
    }
    async dispose() { }
    underlyingDriver() {
        return this.client;
    }
}
exports.PrismaPlanetScaleAdapter = PrismaPlanetScaleAdapter;
class PrismaPlanetScaleAdapterFactory {
    constructor(arg) {
        this.provider = 'mysql';
        this.adapterName = package_json_1.name;
        _PrismaPlanetScaleAdapterFactory_config.set(this, void 0);
        _PrismaPlanetScaleAdapterFactory_client.set(this, void 0);
        if (arg instanceof planetScale.Client) {
            __classPrivateFieldSet(this, _PrismaPlanetScaleAdapterFactory_config, arg.config, "f");
            __classPrivateFieldSet(this, _PrismaPlanetScaleAdapterFactory_client, arg, "f");
        }
        else {
            __classPrivateFieldSet(this, _PrismaPlanetScaleAdapterFactory_config, arg, "f");
        }
    }
    async connect() {
        return new PrismaPlanetScaleAdapter(__classPrivateFieldGet(this, _PrismaPlanetScaleAdapterFactory_client, "f") ?? new planetScale.Client(__classPrivateFieldGet(this, _PrismaPlanetScaleAdapterFactory_config, "f")));
    }
}
exports.PrismaPlanetScaleAdapterFactory = PrismaPlanetScaleAdapterFactory;
_PrismaPlanetScaleAdapterFactory_config = new WeakMap(), _PrismaPlanetScaleAdapterFactory_client = new WeakMap();
