"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const getTestClient_1 = require("../../../../utils/getTestClient");
const setupMysql_1 = require("../../../../utils/setupMysql");
const migrateDb_1 = require("../../__helpers__/migrateDb");
beforeAll(async () => {
    process.env.DATABASE_URL = process.env.TEST_MYSQL_URI.replace('tests', 'tests-mysql-binary-id');
    await (0, setupMysql_1.tearDownMysql)(process.env.DATABASE_URL);
    await (0, migrateDb_1.migrateDb)({
        schemaPath: path_1.default.join(__dirname, 'schema.prisma'),
    });
});
test('find by binary id', async () => {
    const PrismaClient = await (0, getTestClient_1.getTestClient)();
    const prisma = new PrismaClient();
    const binaryString = (str) => new Uint8Array(Buffer.from(str));
    await prisma.entry.deleteMany();
    const a = await prisma.entry.create({
        data: {
            id: binaryString('aaaa'),
            name: 'a',
        },
    });
    const b = await prisma.entry.create({
        data: {
            id: binaryString('bbbb'),
            name: 'b',
        },
    });
    const c = await prisma.entry.create({
        data: {
            id: binaryString('cccc'),
            name: 'c',
        },
    });
    expect(await prisma.entry.findFirst({
        where: {
            id: binaryString('aaaa'),
        },
    })).toEqual(a);
    expect(await prisma.entry.findMany({
        where: {
            id: {
                in: [binaryString('bbbb'), binaryString('cccc')],
            },
        },
    })).toEqual([b, c]);
    await prisma.$disconnect();
});
