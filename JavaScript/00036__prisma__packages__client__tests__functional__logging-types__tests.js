"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../_utils/providers");
const waitFor_1 = require("../_utils/tests/waitFor");
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite(({ provider, clientEngineExecutor }, _suiteMeta, clientMeta) => {
    test('check that query and info logs match their declared types', async () => {
        const prisma = newPrismaClient({
            log: [
                {
                    emit: 'event',
                    level: 'query',
                },
                {
                    emit: 'event',
                    level: 'info',
                },
            ],
        });
        const queryLogs = [];
        prisma.$on('query', (event) => queryLogs.push(event));
        const infoLogs = [];
        prisma.$on('info', (event) => infoLogs.push(event));
        await prisma.user.findMany();
        await (0, waitFor_1.waitFor)(() => {
            // A query log should always be present.
            expect(queryLogs.length).toBeGreaterThan(0);
            // We always have at least one quaint log item with native Rust SQL connectors,
            // and the API calls related logs with Data Proxy, but with driver adapters,
            // MongoDB and QPE there might not necessarily be any info logs in this test.
            if (!clientMeta.driverAdapter &&
                !(provider === providers_1.Providers.MONGODB && !clientMeta.dataProxy) &&
                clientEngineExecutor !== 'remote') {
                expect(infoLogs.length).toBeGreaterThan(0);
            }
        });
        for (const log of queryLogs) {
            expect(log.timestamp).toBeInstanceOf(Date);
            expect(typeof log.query).toBe('string');
            expect(typeof log.params).toBe('string');
            expect(typeof log.duration).toBe('number');
            expect(typeof log.target).toBe('string');
        }
        for (const log of infoLogs) {
            expect(log.timestamp).toBeInstanceOf(Date);
            expect(typeof log.target).toBe('string');
            expect(typeof log.message).toBe('string');
        }
    });
}, {
    skipDefaultClientInstance: true,
});
