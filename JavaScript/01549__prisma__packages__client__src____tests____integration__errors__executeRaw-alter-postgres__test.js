"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_runtime_utils_1 = require("@prisma/client-runtime-utils");
const path_1 = __importDefault(require("path"));
const getTestClient_1 = require("../../../../utils/getTestClient");
const setupPostgres_1 = require("../../../../utils/setupPostgres");
const migrateDb_1 = require("../../__helpers__/migrateDb");
let prisma;
beforeAll(async () => {
    process.env.DATABASE_URL = process.env.TEST_POSTGRES_URI.replace('tests', 'tests-execute-raw-alter');
    await (0, setupPostgres_1.tearDownPostgres)(process.env.DATABASE_URL);
    await (0, migrateDb_1.migrateDb)({
        schemaPath: path_1.default.join(__dirname, 'schema.prisma'),
    });
    const PrismaClient = await (0, getTestClient_1.getTestClient)();
    prisma = new PrismaClient();
});
afterAll(async () => {
    await prisma.$disconnect();
});
test('executeRaw-alter-postgres', async () => {
    const password = 'prisma';
    // Should Throw
    try {
        await prisma.$executeRaw `ALTER USER prisma WITH PASSWORD '${password}'`;
    }
    catch (err) {
        //isReadonlyArray
        expect(err).toMatchInlineSnapshot(`
      Running ALTER using prisma.$executeRaw\`<SQL>\` is not supported
      Using the example below you can still execute your query with Prisma, but please note that it is vulnerable to SQL injection attacks and requires you to take care of input sanitization.

      Example:
        await prisma.$executeRawUnsafe(\`ALTER USER prisma WITH PASSWORD '\${password}'\`)

      More Information: https://pris.ly/d/execute-raw

    `);
    }
    try {
        await prisma.$executeRawUnsafe(`ALTER USER prisma WITH PASSWORD $1`, password);
    }
    catch (err) {
        // String
        expect(err).toMatchInlineSnapshot(`
      Running ALTER using prisma.$executeRawUnsafe(<SQL>, [...values]) is not supported
      Using the example below you can still execute your query with Prisma, but please note that it is vulnerable to SQL injection attacks and requires you to take care of input sanitization.

      Example:
        await prisma.$executeRawUnsafe(\`ALTER USER prisma WITH PASSWORD '\${password}'\`)

      More Information: https://pris.ly/d/execute-raw

    `);
    }
    try {
        await prisma.$executeRaw((0, client_runtime_utils_1.sql) `ALTER USER prisma WITH PASSWORD '${password}'`);
    }
    catch (err) {
        // Else
        expect(err).toMatchInlineSnapshot(`
      Running ALTER using prisma.$executeRaw(sql\`<SQL>\`) is not supported
      Using the example below you can still execute your query with Prisma, but please note that it is vulnerable to SQL injection attacks and requires you to take care of input sanitization.

      Example:
        await prisma.$executeRawUnsafe(\`ALTER USER prisma WITH PASSWORD '\${password}'\`)

      More Information: https://pris.ly/d/execute-raw

    `);
    }
    // Should Work
    const result = await prisma.$executeRawUnsafe(`ALTER USER prisma WITH PASSWORD '${password}'`);
    expect(result).toMatchInlineSnapshot(`0`);
});
