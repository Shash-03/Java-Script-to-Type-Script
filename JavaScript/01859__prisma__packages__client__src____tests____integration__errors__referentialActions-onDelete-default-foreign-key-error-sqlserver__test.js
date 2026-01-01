"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const getTestClient_1 = require("../../../../utils/getTestClient");
const migrateDb_1 = require("../../__helpers__/migrateDb");
const describeIf = (condition) => (condition ? describe : describe.skip);
let prisma;
describeIf(!process.env.TEST_SKIP_MSSQL)('referentialActions-onDelete-default-foreign-key-error(sqlserver)', () => {
    beforeAll(async () => {
        if (!process.env.TEST_MSSQL_JDBC_URI) {
            throw new Error('You must set a value for process.env.TEST_MSSQL_JDBC_URI. See TESTING.md');
        }
        process.env.DATABASE_URL = process.env.TEST_MSSQL_JDBC_URI.replace('master', 'referentialActions-onDelete-default');
        await (0, migrateDb_1.migrateDb)({
            schemaPath: path_1.default.join(__dirname, 'schema.prisma'),
        });
        await (0, getTestClient_1.generateTestClient)();
        const { PrismaClient } = require('./node_modules/@prisma/client');
        prisma = new PrismaClient();
        await prisma.post.deleteMany();
        await prisma.profile.deleteMany();
        await prisma.user.deleteMany();
    });
    afterAll(async () => {
        await prisma.$disconnect();
    });
    test('delete 1 user, should error', async () => {
        await prisma.user.create({
            data: {
                name: 'Bob',
                email: 'bob@prisma.io',
                posts: {
                    create: { title: 'Hello Earth' },
                },
                profile: {
                    create: { bio: 'I like penguins' },
                },
            },
        });
        expect(await prisma.user.findMany()).toHaveLength(1);
        try {
            await prisma.user.delete({
                where: {
                    email: 'bob@prisma.io',
                },
            });
        }
        catch (e) {
            expect(e.message).toMatchInlineSnapshot(`

        Invalid \`prisma.user.delete()\` invocation in
        /client/src/__tests__/integration/errors/referentialActions-onDelete-default-foreign-key-error-sqlserver/test.ts:0:0

          46 expect(await prisma.user.findMany()).toHaveLength(1)
          47 
          48 try {
        → 49   await prisma.user.delete(
        Foreign key constraint violated on the constraint: \`Post_authorId_fkey\`
      `);
        }
    });
});
