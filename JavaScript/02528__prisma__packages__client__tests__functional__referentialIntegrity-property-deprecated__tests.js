"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite((suiteConfig, suiteMeta) => {
    describe('relationMode with deprecated `referentialIntegrity` datasource property', () => {
        beforeEach(async () => {
            await prisma.$transaction([prisma.profileOneToOne.deleteMany(), prisma.userOneToOne.deleteMany()]);
        });
        afterAll(async () => {
            await prisma.$disconnect();
        });
        test('[create] and [delete] should succeed', async () => {
            await prisma.userOneToOne.create({
                data: {
                    id: '1',
                    profile: {
                        create: { id: '1' },
                    },
                },
                include: {
                    profile: true,
                },
            });
            expect(await prisma.userOneToOne.findMany()).toEqual([
                {
                    id: '1',
                    enabled: null,
                },
            ]);
            expect(await prisma.profileOneToOne.findMany()).toEqual([
                {
                    id: '1',
                    userId: '1',
                    enabled: null,
                },
            ]);
            // onDelete: Cascade
            await prisma.userOneToOne.deleteMany();
            expect(await prisma.userOneToOne.findMany()).toEqual([]);
            expect(await prisma.profileOneToOne.findMany()).toEqual([]);
        });
    });
}, {
    optOut: {
        from: [providers_1.Providers.SQLSERVER, providers_1.Providers.MYSQL, providers_1.Providers.POSTGRESQL, providers_1.Providers.COCKROACHDB, providers_1.Providers.MONGODB],
        reason: 'Only testing SQLite, as this is just for testing the deprecated property',
    },
    skipDriverAdapter: {
        from: [providers_1.AdapterProviders.JS_LIBSQL],
        reason: 'js_libsql: SIGABRT crash occurs on having the first transaction with at least two create statements, panic inside `statement.rs` inside libsql',
    },
});
