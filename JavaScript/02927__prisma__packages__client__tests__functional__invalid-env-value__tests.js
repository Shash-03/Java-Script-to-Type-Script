"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_util_1 = require("node:util");
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite(({ provider }, _suiteMeta, clientMeta) => {
    const OLD_ENV = { ...process.env };
    const restoreEnv = () => {
        for (const key of Object.keys(process.env)) {
            if (!(key in OLD_ENV)) {
                delete process.env[key];
            }
        }
        for (const [key, value] of Object.entries(OLD_ENV)) {
            if (value === undefined) {
                delete process.env[key];
            }
            else {
                process.env[key] = value;
            }
        }
    };
    beforeEach(() => {
        restoreEnv();
        process.env[`DATABASE_URI_${provider}`] = 'http://some-invalid-url';
    });
    afterEach(() => {
        restoreEnv();
    });
    test('PrismaClientInitializationError for invalid env', async () => {
        // This test often fails on macOS CI with thrown: "Exceeded timeout of
        // 60000 ms for a hook. Retrying might help, let's find out
        const isMacCI = Boolean(process.env.CI) && ['darwin'].includes(process.platform);
        if (isMacCI) {
            jest.retryTimes(3);
        }
        const prisma = newPrismaClient({});
        const promise = prisma.$connect();
        if (!clientMeta.dataProxy) {
            await promise.catch((e) => {
                const message = (0, node_util_1.stripVTControlCharacters)(e.message);
                expect(e.name).toEqual('PrismaClientInitializationError');
                expect(message).toContain('Error validating datasource `db`: the URL must start with the protocol');
            });
        }
        else {
            throw new Error('Unhandled case');
        }
    });
}, {
    skipDb: true,
    skipDefaultClientInstance: true, // So we can manually call connect for this test
    skip(when, { clientEngineExecutor }) {
        when(clientEngineExecutor === 'remote', `
        When using client engine, since the URL won't be a valid Accelerate URL,
        we will take the local executor code path and will show an error about
        the missing driver adapter instead, which is not what this test is about.
        `);
    },
});
