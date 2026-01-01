"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const expect_type_1 = require("expect-type");
// @ts-ignore
const providers_1 = require("../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite(({ provider }) => {
    test('can create data with an enum value', async () => {
        const { Plan } = loaded;
        await prisma.user.create({
            data: {
                plan: Plan.CUSTOM,
            },
        });
    });
    test('can retrieve data with an enum value', async () => {
        const { Plan } = loaded;
        const user = await prisma.user.create({
            data: {
                plan: Plan.CUSTOM,
            },
        });
        const data = await prisma.user.findFirstOrThrow({
            where: {
                id: user.id,
                plan: Plan.CUSTOM,
            },
        });
        (0, expect_type_1.expectTypeOf)(data.plan).toEqualTypeOf();
        expect(data.plan).toEqual(Plan.CUSTOM);
    });
    test('the enum type can be assigned its own values', () => {
        const { Plan } = loaded;
        const value = Plan.CUSTOM;
        expect(value).toEqual(Plan.CUSTOM);
        expect(value).toEqual('CUSTOM');
        (0, expect_type_1.expectTypeOf)(value).toEqualTypeOf();
        (0, expect_type_1.expectTypeOf)().toEqualTypeOf();
    });
    testIf(provider == providers_1.Providers.SQLITE)('fails at runtime when an invalid entry is entered manually in SQLite', async () => {
        // @ts-test-if: provider !== Providers.MONGODB
        await prisma.$executeRaw `INSERT INTO "User" ("id", "plan") VALUES ('2', 'NONFREE')`;
        const result = await prisma.user.findMany().catch((e) => e);
        expect(result).toBeInstanceOf(Error);
        expect(result.message).toMatch(/Value 'NONFREE' not found in enum 'Plan'/);
    });
    testIf(provider == providers_1.Providers.MONGODB)('fails at runtime when an invalid entry is entered manually in Mongo', async () => {
        // @ts-test-if: provider === Providers.MONGODB
        await prisma.$runCommandRaw({
            insert: 'User',
            documents: [
                {
                    _id: '2',
                    plan: 'NONFREE',
                },
            ],
        });
        const result = await prisma.user.findMany().catch((e) => e);
        expect(result).toBeInstanceOf(Error);
        expect(result.message).toMatch(/Value 'NONFREE' not found in enum 'Plan'/);
    });
}, {
    optOut: {
        from: ['sqlserver'],
        reason: 'enum values are not supported',
    },
});
