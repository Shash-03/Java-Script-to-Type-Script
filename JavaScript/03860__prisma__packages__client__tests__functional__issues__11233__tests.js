"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
// https://github.com/prisma/prisma/issues/11233
_matrix_1.default.setupTestSuite(({ provider, driverAdapter, clientEngineExecutor }) => {
    const usesMariadbDriver = driverAdapter === providers_1.AdapterProviders.JS_MARIADB ||
        (clientEngineExecutor === 'remote' && provider === providers_1.Providers.MYSQL);
    test('should not throw when using Prisma.empty inside $executeRaw', async () => {
        expect.assertions(1);
        let result;
        try {
            result = await prisma.$executeRaw(Prisma.empty);
        }
        catch (error) {
            result = error;
        }
        switch (provider) {
            case providers_1.Providers.SQLITE:
                // TODO the error does not match to the usual one
                if (driverAdapter === providers_1.AdapterProviders.JS_LIBSQL) {
                    expect(result.message).toContain(': not an error');
                }
                else if (driverAdapter === providers_1.AdapterProviders.JS_D1) {
                    expect(result.message).toContain('D1_ERROR: No SQL statements detected.');
                }
                else if (driverAdapter === providers_1.AdapterProviders.JS_BETTER_SQLITE3) {
                    expect(result.message).toContain('The supplied SQL string contains no statements');
                }
                else {
                    expect(result.message).toContain('Raw query failed. Code: `21`. Message: `not an error`');
                }
                break;
            case providers_1.Providers.POSTGRESQL:
            case providers_1.Providers.COCKROACHDB:
            case providers_1.Providers.SQLSERVER:
                expect(result).toEqual(0);
                break;
            case providers_1.Providers.MYSQL:
                if (usesMariadbDriver) {
                    expect(result.message).toContain('sql parameter is mandatory');
                }
                else {
                    expect(result.message).toContain('Query was empty');
                }
                break;
            default:
                throw new Error('invalid provider');
        }
    });
    test('should not throw when using Prisma.empty inside $queryRaw', async () => {
        expect.assertions(1);
        let result;
        try {
            result = await prisma.$queryRaw(Prisma.empty);
        }
        catch (error) {
            result = error;
        }
        switch (provider) {
            case providers_1.Providers.SQLITE:
                // TODO the error does not match to the usual one
                if (driverAdapter === providers_1.AdapterProviders.JS_LIBSQL) {
                    expect(result.message).toContain(': not an error');
                }
                else if (driverAdapter === providers_1.AdapterProviders.JS_D1) {
                    expect(result.message).toContain('D1_ERROR: No SQL statements detected.');
                }
                else if (driverAdapter === providers_1.AdapterProviders.JS_BETTER_SQLITE3) {
                    expect(result.message).toContain('The supplied SQL string contains no statements');
                }
                else {
                    expect(result.message).toContain('Raw query failed. Code: `21`. Message: `not an error`');
                }
                break;
            case providers_1.Providers.POSTGRESQL:
            case providers_1.Providers.COCKROACHDB:
            case providers_1.Providers.SQLSERVER:
                expect(result).toEqual([]);
                break;
            case providers_1.Providers.MYSQL:
                if (usesMariadbDriver) {
                    expect(result.message).toContain('sql parameter is mandatory');
                }
                else {
                    expect(result.message).toContain('Query was empty');
                }
                break;
            default:
                throw new Error('invalid provider');
        }
    });
}, {
    optOut: {
        from: [providers_1.Providers.MONGODB],
        reason: '$raw methods not allowed when using mongodb',
    },
});
