"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvalidTransactionIsolationLevelError = exports.TransactionInternalConsistencyError = exports.TransactionExecutionTimeoutError = exports.TransactionStartTimeoutError = exports.TransactionRolledBackError = exports.TransactionClosedError = exports.TransactionNotFoundError = exports.TransactionManagerError = void 0;
const user_facing_error_1 = require("../user-facing-error");
class TransactionManagerError extends user_facing_error_1.UserFacingError {
    constructor(message, meta) {
        super('Transaction API error: ' + message, 'P2028', meta);
        this.name = 'TransactionManagerError';
    }
}
exports.TransactionManagerError = TransactionManagerError;
class TransactionNotFoundError extends TransactionManagerError {
    constructor() {
        super("Transaction not found. Transaction ID is invalid, refers to an old closed transaction Prisma doesn't have information about anymore, or was obtained before disconnecting.");
    }
}
exports.TransactionNotFoundError = TransactionNotFoundError;
class TransactionClosedError extends TransactionManagerError {
    constructor(operation) {
        super(`Transaction already closed: A ${operation} cannot be executed on a committed transaction.`);
    }
}
exports.TransactionClosedError = TransactionClosedError;
class TransactionRolledBackError extends TransactionManagerError {
    constructor(operation) {
        super(`Transaction already closed: A ${operation} cannot be executed on a transaction that was rolled back.`);
    }
}
exports.TransactionRolledBackError = TransactionRolledBackError;
class TransactionStartTimeoutError extends TransactionManagerError {
    constructor() {
        super('Unable to start a transaction in the given time.');
    }
}
exports.TransactionStartTimeoutError = TransactionStartTimeoutError;
class TransactionExecutionTimeoutError extends TransactionManagerError {
    constructor(operation, { timeout, timeTaken }) {
        super(`A ${operation} cannot be executed on an expired transaction. \
The timeout for this transaction was ${timeout} ms, however ${timeTaken} ms passed since the start \
of the transaction. Consider increasing the interactive transaction timeout \
or doing less work in the transaction.`, { operation, timeout, timeTaken });
    }
}
exports.TransactionExecutionTimeoutError = TransactionExecutionTimeoutError;
class TransactionInternalConsistencyError extends TransactionManagerError {
    constructor(message) {
        super(`Internal Consistency Error: ${message}`);
    }
}
exports.TransactionInternalConsistencyError = TransactionInternalConsistencyError;
class InvalidTransactionIsolationLevelError extends TransactionManagerError {
    constructor(isolationLevel) {
        super(`Invalid isolation level: ${isolationLevel}`, { isolationLevel });
    }
}
exports.InvalidTransactionIsolationLevelError = InvalidTransactionIsolationLevelError;
