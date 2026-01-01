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
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaNeonHttpAdapterFactory = exports.PrismaNeonHttpAdapter = exports.PrismaNeonAdapterFactory = exports.PrismaNeonAdapter = void 0;
const neon = __importStar(require("@neondatabase/serverless"));
const driver_adapter_utils_1 = require("@prisma/driver-adapter-utils");
const package_json_1 = require("../package.json");
const conversion_1 = require("./conversion");
const errors_1 = require("./errors");
const debug = (0, driver_adapter_utils_1.Debug)('prisma:driver-adapter:neon');
/**
 * Base class for http client, ws client and ws transaction
 */
class NeonQueryable {
    constructor() {
        this.provider = 'postgres';
        this.adapterName = package_json_1.name;
    }
    /**
     * Execute a query given as SQL, interpolating the given parameters.
     */
    async queryRaw(query) {
        const tag = '[js::query_raw]';
        debug(`${tag} %O`, query);
        const { fields, rows } = await this.performIO(query);
        const columnNames = fields.map((field) => field.name);
        let columnTypes = [];
        try {
            columnTypes = fields.map((field) => (0, conversion_1.fieldToColumnType)(field.dataTypeID));
        }
        catch (e) {
            if (e instanceof conversion_1.UnsupportedNativeDataType) {
                throw new driver_adapter_utils_1.DriverAdapterError({
                    kind: 'UnsupportedNativeDataType',
                    type: e.type,
                });
            }
            throw e;
        }
        return {
            columnNames,
            columnTypes,
            rows,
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
        // Note: `rowsAffected` can sometimes be null (e.g., when executing `"BEGIN"`)
        return (await this.performIO(query)).rowCount ?? 0;
    }
}
/**
 * Base class for WS-based queryables: top-level client and transaction
 */
class NeonWsQueryable extends NeonQueryable {
    constructor(client) {
        super();
        this.client = client;
    }
    async performIO(query) {
        const { sql, args } = query;
        try {
            const result = await this.client.query({
                text: sql,
                rowMode: 'array',
                types: {
                    // This is the error expected:
                    // No overload matches this call.
                    // The last overload gave the following error.
                    //   Type '(oid: number, format?: any) => (json: string) => unknown' is not assignable to type '{ <T>(oid: number): TypeParser<string, string | T>; <T>(oid: number, format: "text"): TypeParser<string, string | T>; <T>(oid: number, format: "binary"): TypeParser<...>; }'.
                    //     Type '(json: string) => unknown' is not assignable to type 'TypeParser<Buffer, any>'.
                    //       Types of parameters 'json' and 'value' are incompatible.
                    //         Type 'Buffer' is not assignable to type 'string'.ts(2769)
                    //
                    // Because pg-types types expect us to handle both binary and text protocol versions,
                    // where as far we can see, pg will ever pass only text version.
                    //
                    // @ts-expect-error
                    getTypeParser: (oid, format) => {
                        if (format === 'text' && conversion_1.customParsers[oid]) {
                            return conversion_1.customParsers[oid];
                        }
                        return neon.types.getTypeParser(oid, format);
                    },
                },
            }, args.map((arg, i) => (0, conversion_1.mapArg)(arg, query.argTypes[i])));
            return result;
        }
        catch (e) {
            this.onError(e);
        }
    }
    onError(e) {
        debug('Error in onError: %O', e);
        throw new driver_adapter_utils_1.DriverAdapterError((0, errors_1.convertDriverError)(e));
    }
}
class NeonTransaction extends NeonWsQueryable {
    constructor(client, options, cleanup) {
        super(client);
        this.options = options;
        this.cleanup = cleanup;
    }
    async commit() {
        debug(`[js::commit]`);
        this.cleanup?.();
        this.client.release();
    }
    async rollback() {
        debug(`[js::rollback]`);
        this.cleanup?.();
        this.client.release();
    }
}
class PrismaNeonAdapter extends NeonWsQueryable {
    constructor(pool, options) {
        super(pool);
        this.options = options;
        this.isRunning = true;
    }
    executeScript(_script) {
        throw new Error('Not implemented yet');
    }
    async startTransaction(isolationLevel) {
        const options = {
            usePhantomQuery: false,
        };
        const tag = '[js::startTransaction]';
        debug('%s options: %O', tag, options);
        const conn = await this.client.connect().catch((error) => this.onError(error));
        const onError = (err) => {
            debug(`Error from pool connection: ${err.message} %O`, err);
            this.options?.onConnectionError?.(err);
        };
        conn.on('error', onError);
        const cleanup = () => {
            conn.removeListener('error', onError);
        };
        try {
            const tx = new NeonTransaction(conn, options, cleanup);
            await tx.executeRaw({ sql: 'BEGIN', args: [], argTypes: [] });
            if (isolationLevel) {
                await tx.executeRaw({
                    sql: `SET TRANSACTION ISOLATION LEVEL ${isolationLevel}`,
                    args: [],
                    argTypes: [],
                });
            }
            return tx;
        }
        catch (error) {
            cleanup();
            conn.release(error);
            this.onError(error);
        }
    }
    getConnectionInfo() {
        return {
            schemaName: this.options?.schema,
            supportsRelationJoins: true,
        };
    }
    async dispose() {
        if (this.isRunning) {
            await this.client.end();
            this.isRunning = false;
        }
    }
    underlyingDriver() {
        return this.client;
    }
}
exports.PrismaNeonAdapter = PrismaNeonAdapter;
class PrismaNeonAdapterFactory {
    constructor(config, options) {
        this.config = config;
        this.options = options;
        this.provider = 'postgres';
        this.adapterName = package_json_1.name;
    }
    async connect() {
        const pool = new neon.Pool(this.config);
        pool.on('error', (err) => {
            debug(`Error from pool client: ${err.message} %O`, err);
            this.options?.onPoolError?.(err);
        });
        return new PrismaNeonAdapter(pool, this.options);
    }
}
exports.PrismaNeonAdapterFactory = PrismaNeonAdapterFactory;
class PrismaNeonHttpAdapter extends NeonQueryable {
    constructor(client) {
        super();
        // `client.query` is for @neondatabase/serverless v1.0.0 and up, where the
        // root query function `client` is only usable as a template function;
        // `client` is a fallback for earlier versions
        this.client = client.query ?? client;
    }
    executeScript(_script) {
        throw new Error('Not implemented yet');
    }
    async startTransaction() {
        return Promise.reject(new Error('Transactions are not supported in HTTP mode'));
    }
    async performIO(query) {
        const { sql, args: values } = query;
        return await this.client(sql, values, {
            arrayMode: true,
            fullResults: true,
            // pass type parsers to neon() HTTP client, same as in WS client above
            //
            // requires @neondatabase/serverless >= 0.9.5
            // - types option added in https://github.com/neondatabase/serverless/pull/92
            types: {
                getTypeParser: (oid, format) => {
                    if (format === 'text' && conversion_1.customParsers[oid]) {
                        return conversion_1.customParsers[oid];
                    }
                    return neon.types.getTypeParser(oid, format);
                },
            },
            // type `as` cast required until neon types are corrected:
            // https://github.com/neondatabase/serverless/pull/110#issuecomment-2458992991
        });
    }
    async dispose() { }
}
exports.PrismaNeonHttpAdapter = PrismaNeonHttpAdapter;
class PrismaNeonHttpAdapterFactory {
    constructor(connectionString, options) {
        this.connectionString = connectionString;
        this.options = options;
        this.provider = 'postgres';
        this.adapterName = package_json_1.name;
    }
    async connect() {
        return new PrismaNeonHttpAdapter(neon.neon(this.connectionString, this.options));
    }
}
exports.PrismaNeonHttpAdapterFactory = PrismaNeonHttpAdapterFactory;
