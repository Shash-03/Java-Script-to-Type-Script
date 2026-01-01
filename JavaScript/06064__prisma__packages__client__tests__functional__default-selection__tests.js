"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const expect_type_1 = require("expect-type");
const providers_1 = require("../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
_matrix_1.default.setupTestSuite(({ provider }) => {
    beforeAll(async () => {
        const input = {
            value: 'Foo',
            relation: {
                create: {},
            },
        };
        if (provider !== providers_1.Providers.SQLITE && provider !== providers_1.Providers.SQLSERVER) {
            // @ts-test-if: provider !== Providers.SQLITE && provider !== Providers.SQLSERVER
            input.enum = 'A';
        }
        if (provider === providers_1.Providers.POSTGRESQL || provider === providers_1.Providers.COCKROACHDB || provider === providers_1.Providers.MONGODB) {
            // @ts-test-if: provider === Providers.POSTGRESQL || provider === Providers.COCKROACHDB || provider === Providers.MONGODB
            input.list = ['Hello', 'world'];
            // @ts-test-if: provider === Providers.POSTGRESQL || provider === Providers.COCKROACHDB || provider === Providers.MONGODB
            input.enumList = ['A', 'B'];
        }
        if (provider === providers_1.Providers.MONGODB) {
            // @ts-test-if: provider === Providers.MONGODB
            input.composite = { value: 'I am composite' };
        }
        await prisma.model.create({ data: input });
    });
    test('includes scalars', async () => {
        const model = await prisma.model.findFirstOrThrow();
        expect(model.id).toBeDefined();
        expect(model.value).toBeDefined();
        expect(model.otherId).toBeDefined();
    });
    test('does not include relations', async () => {
        const model = await prisma.model.findFirstOrThrow();
        (0, expect_type_1.expectTypeOf)(model).not.toHaveProperty('relation');
        expect(model).not.toHaveProperty('relation');
    });
    testIf(provider !== providers_1.Providers.SQLITE && provider !== providers_1.Providers.SQLSERVER)('includes enums', async () => {
        const model = await prisma.model.findFirstOrThrow();
        // @ts-test-if: provider !== Providers.SQLITE && provider !== Providers.SQLSERVER
        expect(model.enum).toBeDefined();
    });
    testIf(provider === providers_1.Providers.POSTGRESQL || provider === providers_1.Providers.COCKROACHDB || provider === providers_1.Providers.MONGODB)('includes lists', async () => {
        const model = await prisma.model.findFirstOrThrow();
        // @ts-test-if: provider === Providers.POSTGRESQL || provider === Providers.COCKROACHDB || provider === Providers.MONGODB
        expect(model.list).toBeDefined();
    });
    testIf(provider === providers_1.Providers.POSTGRESQL || provider === providers_1.Providers.COCKROACHDB || provider === providers_1.Providers.MONGODB)('includes enum lists', async () => {
        const model = await prisma.model.findFirstOrThrow();
        // @ts-test-if: provider === Providers.POSTGRESQL || provider === Providers.COCKROACHDB || provider === Providers.MONGODB
        expect(model.enumList).toBeDefined();
    });
    testIf(provider === providers_1.Providers.MONGODB)('includes composites', async () => {
        const model = await prisma.model.findFirstOrThrow();
        // @ts-test-if: provider === Providers.MONGODB
        expect(model.composite).toBeDefined();
    });
});
