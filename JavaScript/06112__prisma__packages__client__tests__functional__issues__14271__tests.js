"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const providers_1 = require("../../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
// TODO: maybe we can split each relation into a separate file for readability
_matrix_1.default.setupTestSuite((suiteConfig, suiteMeta) => {
    describe('issue 14271', () => {
        afterAll(async () => {
            await prisma.$disconnect();
        });
        test('issue 14271', async () => {
            await prisma['hub'].create({
                data: {
                    name: 'hub-1',
                    batteryLevels: {
                        createMany: {
                            data: [
                                {
                                    name: 'battery-1-hub-1',
                                },
                                {
                                    name: 'battery-2-hub-1',
                                },
                            ],
                        },
                    },
                },
            });
            await prisma['hub'].create({
                data: {
                    name: 'hub-2',
                    batteryLevels: {
                        createMany: {
                            data: [
                                {
                                    name: 'battery-1-hub-2',
                                },
                                {
                                    name: 'battery-2-hub-2',
                                },
                            ],
                        },
                    },
                },
            });
            expect(await prisma['hub'].findMany({ orderBy: { id: 'asc' } })).toMatchInlineSnapshot(`
          [
            {
              "id": 1,
              "name": "hub-1",
            },
            {
              "id": 2,
              "name": "hub-2",
            },
          ]
        `);
            expect(await prisma['batteryLevel'].findMany({ orderBy: { id: 'asc' } })).toMatchInlineSnapshot(`
          [
            {
              "hubId": 1,
              "id": 1,
              "name": "battery-1-hub-1",
            },
            {
              "hubId": 1,
              "id": 2,
              "name": "battery-2-hub-1",
            },
            {
              "hubId": 2,
              "id": 3,
              "name": "battery-1-hub-2",
            },
            {
              "hubId": 2,
              "id": 4,
              "name": "battery-2-hub-2",
            },
          ]
        `);
            await prisma['hub'].delete({
                where: { name: 'hub-1' },
            });
            expect(await prisma['hub'].findMany({})).toMatchInlineSnapshot(`
          [
            {
              "id": 2,
              "name": "hub-2",
            },
          ]
        `);
            expect(await prisma['batteryLevel'].findMany({ orderBy: { id: 'asc' } })).toMatchInlineSnapshot(`
          [
            {
              "hubId": null,
              "id": 1,
              "name": "battery-1-hub-1",
            },
            {
              "hubId": null,
              "id": 2,
              "name": "battery-2-hub-1",
            },
            {
              "hubId": 2,
              "id": 3,
              "name": "battery-1-hub-2",
            },
            {
              "hubId": 2,
              "id": 4,
              "name": "battery-2-hub-2",
            },
          ]
        `);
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
        reason: 'Only testing postgresql',
    },
});
