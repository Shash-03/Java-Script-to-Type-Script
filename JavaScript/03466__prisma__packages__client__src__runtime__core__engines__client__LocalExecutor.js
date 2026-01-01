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
var _LocalExecutor_options, _LocalExecutor_driverAdapter, _LocalExecutor_transactionManager, _LocalExecutor_connectionInfo;
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalExecutor = void 0;
const client_engine_runtime_1 = require("@prisma/client-engine-runtime");
class LocalExecutor {
    constructor(options, driverAdapter, transactionManager) {
        _LocalExecutor_options.set(this, void 0);
        _LocalExecutor_driverAdapter.set(this, void 0);
        _LocalExecutor_transactionManager.set(this, void 0);
        _LocalExecutor_connectionInfo.set(this, void 0);
        __classPrivateFieldSet(this, _LocalExecutor_options, options, "f");
        __classPrivateFieldSet(this, _LocalExecutor_driverAdapter, driverAdapter, "f");
        __classPrivateFieldSet(this, _LocalExecutor_transactionManager, transactionManager, "f");
        __classPrivateFieldSet(this, _LocalExecutor_connectionInfo, driverAdapter.getConnectionInfo?.(), "f");
    }
    static async connect(options) {
        let driverAdapter = undefined;
        let transactionManager = undefined;
        try {
            driverAdapter = await options.driverAdapterFactory.connect();
            transactionManager = new client_engine_runtime_1.TransactionManager({
                driverAdapter,
                transactionOptions: options.transactionOptions,
                tracingHelper: options.tracingHelper,
                onQuery: options.onQuery,
                provider: options.provider,
            });
        }
        catch (error) {
            await driverAdapter?.dispose();
            throw error;
        }
        return new LocalExecutor(options, driverAdapter, transactionManager);
    }
    getConnectionInfo() {
        const connectionInfo = __classPrivateFieldGet(this, _LocalExecutor_connectionInfo, "f") ?? { supportsRelationJoins: false };
        return Promise.resolve({ provider: __classPrivateFieldGet(this, _LocalExecutor_driverAdapter, "f").provider, connectionInfo });
    }
    async execute({ plan, placeholderValues, transaction, batchIndex, queryInfo }) {
        const queryable = transaction
            ? await __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f").getTransaction(transaction, batchIndex !== undefined ? 'batch query' : 'query')
            : __classPrivateFieldGet(this, _LocalExecutor_driverAdapter, "f");
        const interpreter = client_engine_runtime_1.QueryInterpreter.forSql({
            transactionManager: transaction ? { enabled: false } : { enabled: true, manager: __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f") },
            placeholderValues,
            onQuery: __classPrivateFieldGet(this, _LocalExecutor_options, "f").onQuery,
            tracingHelper: __classPrivateFieldGet(this, _LocalExecutor_options, "f").tracingHelper,
            provider: __classPrivateFieldGet(this, _LocalExecutor_options, "f").provider,
            connectionInfo: __classPrivateFieldGet(this, _LocalExecutor_connectionInfo, "f"),
            sqlCommenter: __classPrivateFieldGet(this, _LocalExecutor_options, "f").sqlCommenters && {
                plugins: __classPrivateFieldGet(this, _LocalExecutor_options, "f").sqlCommenters,
                queryInfo,
            },
        });
        return await interpreter.run(plan, queryable);
    }
    async startTransaction(options) {
        return { ...(await __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f").startTransaction(options)), payload: undefined };
    }
    async commitTransaction(transaction) {
        await __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f").commitTransaction(transaction.id);
    }
    async rollbackTransaction(transaction) {
        await __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f").rollbackTransaction(transaction.id);
    }
    async disconnect() {
        try {
            await __classPrivateFieldGet(this, _LocalExecutor_transactionManager, "f").cancelAllTransactions();
        }
        finally {
            await __classPrivateFieldGet(this, _LocalExecutor_driverAdapter, "f").dispose();
        }
    }
    apiKey() {
        return null;
    }
}
exports.LocalExecutor = LocalExecutor;
_LocalExecutor_options = new WeakMap(), _LocalExecutor_driverAdapter = new WeakMap(), _LocalExecutor_transactionManager = new WeakMap(), _LocalExecutor_connectionInfo = new WeakMap();
