"use strict";
var __classPrivateFieldSet = (this && this.__classPrivateFieldSet) || function (receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
};
var __classPrivateFieldGet = (this && this.__classPrivateFieldGet) || function (receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var _a, _LibSqlTransaction_unlockParent, _PrismaLibSqlAdapterFactoryBase_config, _PrismaLibSqlAdapterFactoryBase_options;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaLibSqlAdapterFactoryBase = exports.PrismaLibSqlAdapter = void 0;
const driver_adapter_utils_1 = require("@prisma/driver-adapter-utils");
const async_mutex_1 = require("async-mutex");
const package_json_1 = require("../package.json");
const conversion_1 = require("./conversion");
const errors_1 = require("./errors");
const debug = (0, driver_adapter_utils_1.Debug)('prisma:driver-adapter:libsql');
const LOCK_TAG = Symbol();
class LibSqlQueryable {
    constructor(client, adapterOptions) {
        this.client = client;
        this.adapterOptions = adapterOptions;
        this.provider = 'sqlite';
        this.adapterName = package_json_1.name;
        this[_a] = new async_mutex_1.Mutex();
    }
    /**
     * Execute a query given as SQL, interpolating the given parameters.
     */
    async queryRaw(query) {
        const tag = '[js::query_raw]';
        debug(`${tag} %O`, query);
        const { columns, rows, columnTypes: declaredColumnTypes } = await this.performIO(query);
        const columnTypes = (0, conversion_1.getColumnTypes)(declaredColumnTypes, rows);
        return {
            columnNames: columns,
            columnTypes,
            rows: rows.map((row) => (0, conversion_1.mapRow)(row, columnTypes)),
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
        return (await this.performIO(query)).rowsAffected ?? 0;
    }
    /**
     * Run a query against the database, returning the result set.
     * Should the query fail due to a connection error, the connection is
     * marked as unhealthy.
     */
    async performIO(query) {
        const release = await this[LOCK_TAG].acquire();
        try {
            const result = await this.client.execute({
                sql: query.sql,
                args: query.args.map((arg, i) => (0, conversion_1.mapArg)(arg, query.argTypes[i], this.adapterOptions)),
            });
            return result;
        }
        catch (e) {
            this.onError(e);
        }
        finally {
            release();
        }
    }
    onError(error) {
        debug('Error in performIO: %O', error);
        throw new driver_adapter_utils_1.DriverAdapterError((0, errors_1.convertDriverError)(error));
    }
}
_a = LOCK_TAG;
class LibSqlTransaction extends LibSqlQueryable {
    constructor(client, options, adapterOptions, unlockParent) {
        super(client, adapterOptions);
        this.options = options;
        _LibSqlTransaction_unlockParent.set(this, void 0);
        __classPrivateFieldSet(this, _LibSqlTransaction_unlockParent, unlockParent, "f");
    }
    async commit() {
        debug(`[js::commit]`);
        try {
            await this.client.commit();
        }
        finally {
            __classPrivateFieldGet(this, _LibSqlTransaction_unlockParent, "f").call(this);
        }
    }
    async rollback() {
        debug(`[js::rollback]`);
        try {
            await this.client.rollback();
        }
        catch (error) {
            debug('error in rollback:', error);
        }
        finally {
            __classPrivateFieldGet(this, _LibSqlTransaction_unlockParent, "f").call(this);
        }
    }
}
_LibSqlTransaction_unlockParent = new WeakMap();
class PrismaLibSqlAdapter extends LibSqlQueryable {
    constructor(client, adapterOptions) {
        super(client, adapterOptions);
    }
    async executeScript(script) {
        const release = await this[LOCK_TAG].acquire();
        try {
            await this.client.executeMultiple(script);
        }
        catch (e) {
            this.onError(e);
        }
        finally {
            release();
        }
    }
    async startTransaction(isolationLevel) {
        if (isolationLevel && isolationLevel !== 'SERIALIZABLE') {
            throw new driver_adapter_utils_1.DriverAdapterError({
                kind: 'InvalidIsolationLevel',
                level: isolationLevel,
            });
        }
        const options = {
            usePhantomQuery: true,
        };
        const tag = '[js::startTransaction]';
        debug('%s options: %O', tag, options);
        const release = await this[LOCK_TAG].acquire();
        try {
            const tx = await this.client.transaction('deferred');
            return new LibSqlTransaction(tx, options, this.adapterOptions, release);
        }
        catch (e) {
            // note: we only release the lock if creating the transaction fails, it must stay locked otherwise,
            // hence `catch` and rethrowing the error and not `finally`.
            release();
            this.onError(e);
        }
    }
    dispose() {
        this.client.close();
        return Promise.resolve();
    }
}
exports.PrismaLibSqlAdapter = PrismaLibSqlAdapter;
class PrismaLibSqlAdapterFactoryBase {
    constructor(config, options) {
        this.provider = 'sqlite';
        this.adapterName = package_json_1.name;
        _PrismaLibSqlAdapterFactoryBase_config.set(this, void 0);
        _PrismaLibSqlAdapterFactoryBase_options.set(this, void 0);
        __classPrivateFieldSet(this, _PrismaLibSqlAdapterFactoryBase_config, config, "f");
        __classPrivateFieldSet(this, _PrismaLibSqlAdapterFactoryBase_options, options, "f");
    }
    connect() {
        return Promise.resolve(new PrismaLibSqlAdapter(this.createClient(__classPrivateFieldGet(this, _PrismaLibSqlAdapterFactoryBase_config, "f")), __classPrivateFieldGet(this, _PrismaLibSqlAdapterFactoryBase_options, "f")));
    }
    connectToShadowDb() {
        // TODO: the user should be able to provide a custom URL for the shadow database
        return Promise.resolve(new PrismaLibSqlAdapter(this.createClient({ ...__classPrivateFieldGet(this, _PrismaLibSqlAdapterFactoryBase_config, "f"), url: ':memory:' }), __classPrivateFieldGet(this, _PrismaLibSqlAdapterFactoryBase_options, "f")));
    }
}
exports.PrismaLibSqlAdapterFactoryBase = PrismaLibSqlAdapterFactoryBase;
_PrismaLibSqlAdapterFactoryBase_config = new WeakMap(), _PrismaLibSqlAdapterFactoryBase_options = new WeakMap();
