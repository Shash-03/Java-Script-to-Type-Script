"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bindAdapter = exports.bindSqlAdapterFactory = exports.bindMigrationAwareSqlAdapterFactory = void 0;
const debug_1 = require("./debug");
const error_1 = require("./error");
const result_1 = require("./result");
const debug = (0, debug_1.Debug)('driver-adapter-utils');
class ErrorRegistryInternal {
    constructor() {
        this.registeredErrors = [];
    }
    consumeError(id) {
        return this.registeredErrors[id];
    }
    registerNewError(error) {
        let i = 0;
        while (this.registeredErrors[i] !== undefined) {
            i++;
        }
        this.registeredErrors[i] = { error };
        return i;
    }
}
function copySymbolsFromSource(source, target) {
    const symbols = Object.getOwnPropertySymbols(source);
    const symbolObject = Object.fromEntries(symbols.map((symbol) => [symbol, true]));
    Object.assign(target, symbolObject);
}
const bindMigrationAwareSqlAdapterFactory = (adapterFactory) => {
    const errorRegistry = new ErrorRegistryInternal();
    const boundFactory = {
        adapterName: adapterFactory.adapterName,
        provider: adapterFactory.provider,
        errorRegistry,
        connect: async (...args) => {
            const ctx = await wrapAsync(errorRegistry, adapterFactory.connect.bind(adapterFactory))(...args);
            return ctx.map((ctx) => (0, exports.bindAdapter)(ctx, errorRegistry));
        },
        connectToShadowDb: async (...args) => {
            const ctx = await wrapAsync(errorRegistry, adapterFactory.connectToShadowDb.bind(adapterFactory))(...args);
            return ctx.map((ctx) => (0, exports.bindAdapter)(ctx, errorRegistry));
        },
    };
    copySymbolsFromSource(adapterFactory, boundFactory);
    return boundFactory;
};
exports.bindMigrationAwareSqlAdapterFactory = bindMigrationAwareSqlAdapterFactory;
const bindSqlAdapterFactory = (adapterFactory) => {
    const errorRegistry = new ErrorRegistryInternal();
    const boundFactory = {
        adapterName: adapterFactory.adapterName,
        provider: adapterFactory.provider,
        errorRegistry,
        connect: async (...args) => {
            const ctx = await wrapAsync(errorRegistry, adapterFactory.connect.bind(adapterFactory))(...args);
            return ctx.map((ctx) => (0, exports.bindAdapter)(ctx, errorRegistry));
        },
    };
    copySymbolsFromSource(adapterFactory, boundFactory);
    return boundFactory;
};
exports.bindSqlAdapterFactory = bindSqlAdapterFactory;
// *.bind(adapter) is required to preserve the `this` context of functions whose
// execution is delegated to napi.rs.
const bindAdapter = (adapter, errorRegistry = new ErrorRegistryInternal()) => {
    const boundAdapter = {
        adapterName: adapter.adapterName,
        errorRegistry,
        queryRaw: wrapAsync(errorRegistry, adapter.queryRaw.bind(adapter)),
        executeRaw: wrapAsync(errorRegistry, adapter.executeRaw.bind(adapter)),
        executeScript: wrapAsync(errorRegistry, adapter.executeScript.bind(adapter)),
        dispose: wrapAsync(errorRegistry, adapter.dispose.bind(adapter)),
        provider: adapter.provider,
        startTransaction: async (...args) => {
            const ctx = await wrapAsync(errorRegistry, adapter.startTransaction.bind(adapter))(...args);
            return ctx.map((ctx) => bindTransaction(errorRegistry, ctx));
        },
    };
    if (adapter.getConnectionInfo) {
        boundAdapter.getConnectionInfo = wrapSync(errorRegistry, adapter.getConnectionInfo.bind(adapter));
    }
    return boundAdapter;
};
exports.bindAdapter = bindAdapter;
// *.bind(transaction) is required to preserve the `this` context of functions whose
// execution is delegated to napi.rs.
const bindTransaction = (errorRegistry, transaction) => {
    return {
        adapterName: transaction.adapterName,
        provider: transaction.provider,
        options: transaction.options,
        queryRaw: wrapAsync(errorRegistry, transaction.queryRaw.bind(transaction)),
        executeRaw: wrapAsync(errorRegistry, transaction.executeRaw.bind(transaction)),
        commit: wrapAsync(errorRegistry, transaction.commit.bind(transaction)),
        rollback: wrapAsync(errorRegistry, transaction.rollback.bind(transaction)),
    };
};
function wrapAsync(registry, fn) {
    return async (...args) => {
        try {
            return (0, result_1.ok)(await fn(...args));
        }
        catch (error) {
            debug('[error@wrapAsync]', error);
            // unwrap the cause of exceptions thrown by driver adapters if there is one
            if ((0, error_1.isDriverAdapterError)(error)) {
                return (0, result_1.err)(error.cause);
            }
            const id = registry.registerNewError(error);
            return (0, result_1.err)({ kind: 'GenericJs', id });
        }
    };
}
function wrapSync(registry, fn) {
    return (...args) => {
        try {
            return (0, result_1.ok)(fn(...args));
        }
        catch (error) {
            debug('[error@wrapSync]', error);
            // unwrap the cause of exceptions thrown by driver adapters if there is one
            if ((0, error_1.isDriverAdapterError)(error)) {
                return (0, result_1.err)(error.cause);
            }
            const id = registry.registerNewError(error);
            return (0, result_1.err)({ kind: 'GenericJs', id });
        }
    };
}
