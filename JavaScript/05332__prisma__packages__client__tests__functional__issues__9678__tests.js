"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// @ts-ignore
const crypto_1 = __importDefault(require("crypto"));
const providers_1 = require("../../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
const data = [
    { name: 'name', id: crypto_1.default.randomBytes(12).toString('hex') },
    { name: 'name', id: crypto_1.default.randomBytes(12).toString('hex') },
    { name: 'name', id: crypto_1.default.randomBytes(12).toString('hex') },
];
jest.retryTimes(3);
/**
 * Reproduction for issue #9678
 */
_matrix_1.default.setupTestSuite(({ provider, driverAdapter }) => {
    // TODO: crashes the database when used with js_planetscale driver adapter
    // TODO: can also randomly hang for mssql
    testIf(driverAdapter !== 'js_planetscale' && driverAdapter !== 'js_mssql')('concurrent deleteMany/createMany', async () => {
        const MAX_RETRIES = 5;
        let hasRetried = false;
        const fn = async () => {
            for (let retries = 0; retries < MAX_RETRIES; retries++) {
                let result;
                try {
                    result = await prisma.$transaction([prisma.resource.deleteMany({ where: { name: 'name' } }), prisma.resource.createMany({ data })], {
                        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
                    });
                }
                catch (e) {
                    // P2034 = Transaction failed due to a write conflict or a deadlock. Please retry your transaction
                    if (e.code === 'P2034') {
                        hasRetried = true;
                        continue;
                    }
                    throw e;
                }
                return result;
            }
        };
        // FIXME: Potentially flaky test case
        await Promise.all([fn(), fn(), fn(), fn(), fn(), fn(), fn(), fn(), fn(), fn()]);
        // Before https://github.com/prisma/prisma-engines/pull/4249
        // The expectation for all providers that `hasRetried` would be set as `true`
        // It has changed for MySQL and SQL Server only
        // and also for cockroachdb, but not deterministic
        if (provider === providers_1.Providers.COCKROACHDB) {
            // no expectation, it looks flaky
        }
        else if (provider === providers_1.Providers.MYSQL || provider === providers_1.Providers.SQLSERVER) {
            expect(hasRetried).toBe(false);
        }
        else {
            expect(hasRetried).toBe(true);
        }
    });
}, {
    optOut: {
        from: ['sqlite', 'mongodb'],
        reason: `
        sqlite - concurrent transactions are not supported
        mongo - isolation levels are not supported
      `,
    },
});
