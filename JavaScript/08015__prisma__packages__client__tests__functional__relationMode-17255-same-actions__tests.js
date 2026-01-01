"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../_utils/providers");
const checkIfEmpty_1 = require("../_utils/relationMode/checkIfEmpty");
const conditionalError_1 = require("../_utils/relationMode/conditionalError");
const _matrix_1 = __importDefault(require("./_matrix"));
// 1:1 relation
async function createXItems({ count }) {
    const prismaPromises = [];
    for (let i = 0; i < count; i++) {
        // We want to start at 1
        const id = (i + 1).toString();
        const prismaPromise = prisma.main.create({
            data: {
                id,
                bob: {
                    create: { id },
                },
                alice: {
                    create: { id },
                },
            },
            include: {
                bob: true,
                alice: true,
            },
        });
        prismaPromises.push(prismaPromise);
    }
    return await prisma.$transaction(prismaPromises);
}
_matrix_1.default.setupTestSuite(({ provider, driverAdapter, relationMode, onUpdate, onDelete }) => {
    const conditionalError = conditionalError_1.ConditionalError.new()
        .with('provider', provider)
        .with('driverAdapter', driverAdapter)
        // @ts-ignore
        .with('relationMode', relationMode || 'foreignKeys');
    describe('not-original', () => {
        beforeEach(async () => {
            // The order is important here
            const queries = [prisma.bob.deleteMany(), prisma.main.deleteMany(), prisma.alice.deleteMany()];
            await prisma.$transaction(queries);
            await (0, checkIfEmpty_1.checkIfEmpty)('alice', 'bob', 'main');
            await createXItems({
                count: 2,
            });
        });
        describeIf(['Restrict', 'NoAction', 'SetNull'].includes(onUpdate))('onUpdate: Restrict, NoAction, SetNull', () => {
            test('relationMode=foreignKeys [update] main with nested delete alice should fail', async () => {
                const errors = {
                    DEFAULT: "The change you are trying to make would violate the required relation 'BobToMain' between the `Main` and `Bob` models.",
                    // It's inverted for Restrict only?
                    Restrict: "The change you are trying to make would violate the required relation 'AliceToMain' between the `Main` and `Alice` models.",
                    NoAction: "The change you are trying to make would violate the required relation 'AliceToMain' between the `Main` and `Alice` models.",
                };
                const bobCountBefore = await prisma.bob.count();
                // now, update the main instance and delete alice
                await expect(prisma.main.update({
                    where: { id: '1' },
                    data: { alice: { delete: true } },
                })).rejects.toThrow(conditionalError.snapshot({
                    foreignKeys: {
                        [providers_1.Providers.POSTGRESQL]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.Providers.COCKROACHDB]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.Providers.MYSQL]: 'Foreign key constraint violated on the fields: (`aliceId`)',
                        [providers_1.Providers.SQLSERVER]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.Providers.SQLITE]: 'Foreign key constraint violated on the foreign key',
                        [providers_1.AdapterProviders.JS_D1]: 'D1_ERROR: FOREIGN KEY constraint failed',
                        [providers_1.AdapterProviders.JS_NEON]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.AdapterProviders.JS_PG]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.AdapterProviders.JS_PG_COCKROACHDB]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.AdapterProviders.JS_PLANETSCALE]: 'Foreign key constraint violated on the fields: (`aliceId`)',
                        [providers_1.AdapterProviders.JS_MSSQL]: 'Foreign key constraint violated on the constraint: `Main_aliceId_fkey`',
                        [providers_1.AdapterProviders.JS_MARIADB]: 'Foreign key constraint violated on the fields: (`aliceId`)',
                    },
                    prisma: errors[onDelete],
                }));
                const bobCountAfter = await prisma.bob.count();
                // No deletion should happen
                expect(bobCountAfter).toEqual(bobCountBefore);
                expect(await prisma.main.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        // We expect the that aliceId stays the same
                        aliceId: '1',
                    },
                    { id: '2', aliceId: '2' },
                ]);
                expect(await prisma.bob.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        mainId: '1',
                    },
                    { id: '2', mainId: '2' },
                ]);
                expect(await prisma.alice.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                    },
                    { id: '2' },
                ]);
            });
        });
        describeIf(['DEFAULT'].includes(onDelete))('onDelete: DEFAULT', () => {
            test('[update] main with nested delete alice should succeed', async () => {
                const bobCountBefore = await prisma.bob.count();
                // now, update the main instance and delete alice
                await prisma.main.update({
                    where: { id: '1' },
                    data: { alice: { delete: true } },
                });
                const bobCountAfter = await prisma.bob.count();
                // No deletion should happen
                expect(bobCountAfter).toEqual(bobCountBefore);
                expect(await prisma.main.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        // We expect that aliceId turns null
                        aliceId: null,
                    },
                    { id: '2', aliceId: '2' },
                ]);
                expect(await prisma.bob.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        mainId: '1',
                    },
                    { id: '2', mainId: '2' },
                ]);
                expect(await prisma.alice.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    // We expect the deletion of "1" to happen
                    { id: '2' },
                ]);
            });
        });
        describeIf(['Cascade'].includes(onDelete))('onDelete: Cascade', () => {
            test('[update] main with nested delete alice should succeed', async () => {
                const bobCountBefore = await prisma.bob.count();
                // now, update the main instance and delete alice
                await prisma.main.update({
                    where: { id: '1' },
                    data: { alice: { delete: true } },
                });
                const bobCountAfter = await prisma.bob.count();
                // Deletion should happen
                expect(bobCountAfter).toEqual(bobCountBefore - 1);
                expect(await prisma.main.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    // We expect the deletion of "1" to happen
                    { id: '2', aliceId: '2' },
                ]);
                expect(await prisma.bob.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    // We expect the deletion of "1" to happen
                    { id: '2', mainId: '2' },
                ]);
                expect(await prisma.alice.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    // We expect the deletion of "1" to happen
                    { id: '2' },
                ]);
            });
            test('[update] main with nested disconnect alice should succeed', async () => {
                const bobCountBefore = await prisma.bob.count();
                // now, update the main instance and delete alice
                await prisma.main.update({
                    where: { id: '1' },
                    data: { alice: { disconnect: true } },
                });
                const bobCountAfter = await prisma.bob.count();
                // No deletion should happen
                expect(bobCountAfter).toEqual(bobCountBefore);
                expect(await prisma.main.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        // We expect the disconnect to happen
                        aliceId: null,
                    },
                    { id: '2', aliceId: '2' },
                ]);
                expect(await prisma.bob.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                        mainId: '1',
                    },
                    { id: '2', mainId: '2' },
                ]);
                expect(await prisma.alice.findMany({
                    orderBy: { id: 'asc' },
                })).toEqual([
                    {
                        id: '1',
                    },
                    { id: '2' },
                ]);
            });
        });
    });
}, 
// Use `optOut` to opt out from testing the default selected providers
// otherwise the suite will require all providers to be specified.
{
    optOut: {
        from: [
            providers_1.Providers.MONGODB,
            providers_1.Providers.SQLSERVER,
            providers_1.Providers.MYSQL,
            providers_1.Providers.POSTGRESQL,
            providers_1.Providers.COCKROACHDB,
            providers_1.Providers.SQLITE,
        ],
        reason: 'Only testing xyz provider(s) so opting out of xxx',
    },
    skipDriverAdapter: {
        from: [providers_1.AdapterProviders.JS_LIBSQL],
        reason: 'js_libsql: SIGABRT due to panic in libsql (not yet implemented: array)', // TODO: ORM-867
    },
});
