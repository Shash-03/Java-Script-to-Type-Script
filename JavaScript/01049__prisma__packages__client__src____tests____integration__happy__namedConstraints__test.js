"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = __importDefault(require("path"));
const getTestClient_1 = require("../../../../utils/getTestClient");
const migrateDb_1 = require("../../__helpers__/migrateDb");
let prisma;
describe('namedConstraints(sqlite) - with preview flag', () => {
    beforeAll(async () => {
        await (0, migrateDb_1.migrateDb)({
            schemaPath: path_1.default.join(__dirname, 'schema.prisma'),
        });
        await (0, getTestClient_1.generateTestClient)();
        const { PrismaClient } = require('./node_modules/@prisma/client');
        prisma = new PrismaClient();
    });
    beforeEach(async () => {
        await prisma.atAtId.deleteMany();
        await prisma.atAtIdNamed.deleteMany();
        await prisma.atAtUnique.deleteMany();
        await prisma.atAtUniqueNamed.deleteMany();
    });
    afterAll(async () => {
        await prisma.$disconnect();
    });
    test('findUnique using @@id by default name', async () => {
        await prisma.atAtId.create({
            data: {
                key1: 'data',
                key2: 2,
            },
        });
        const result = await prisma.atAtId.findUnique({
            where: {
                key1_key2: {
                    key1: 'data',
                    key2: 2,
                },
            },
        });
        expect(result).toEqual({
            key1: 'data',
            key2: 2,
        });
    });
    test('findUnique using @@id by custom name', async () => {
        await prisma.atAtIdNamed.create({
            data: {
                key1: 'data',
                key2: 2,
            },
        });
        const result = await prisma.atAtIdNamed.findUnique({
            where: {
                namedConstraintId: {
                    key1: 'data',
                    key2: 2,
                },
            },
        });
        expect(result).toEqual({
            key1: 'data',
            key2: 2,
        });
    });
    test('findUnique using @@unique by default name', async () => {
        await prisma.atAtUnique.create({
            data: {
                key1: 'data',
                key2: 2,
            },
        });
        const result = await prisma.atAtUnique.findUnique({
            where: {
                key1_key2: {
                    key1: 'data',
                    key2: 2,
                },
            },
        });
        expect(result).toEqual({
            key1: 'data',
            key2: 2,
        });
    });
    test('findUnique using @@unique by custom name', async () => {
        await prisma.atAtUniqueNamed.create({
            data: {
                key1: 'data',
                key2: 2,
            },
        });
        const result = await prisma.atAtUniqueNamed.findUnique({
            where: {
                namedConstraintUnique: {
                    key1: 'data',
                    key2: 2,
                },
            },
        });
        expect(result).toEqual({
            key1: 'data',
            key2: 2,
        });
    });
});
