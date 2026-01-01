"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const copycat_1 = require("@snaplet/copycat");
const providers_1 = require("../../_utils/providers");
const _matrix_1 = __importDefault(require("./_matrix"));
// ported from: blog
_matrix_1.default.setupTestSuite(() => {
    beforeEach(async () => {
        await prisma.user.deleteMany();
        await prisma.user.create({
            data: {
                id: copycat_1.copycat.uuid(1).replaceAll('-', '').slice(-24),
                email: copycat_1.copycat.email(1),
                age: 20,
            },
        });
        await prisma.user.create({
            data: {
                id: copycat_1.copycat.uuid(2).replaceAll('-', '').slice(-24),
                email: copycat_1.copycat.email(2),
                age: 45,
            },
        });
        await prisma.user.create({
            data: {
                id: copycat_1.copycat.uuid(3).replaceAll('-', '').slice(-24),
                email: copycat_1.copycat.email(3),
                age: 60,
            },
        });
        await prisma.user.create({
            data: {
                id: copycat_1.copycat.uuid(4).replaceAll('-', '').slice(-24),
                email: copycat_1.copycat.email(4),
                age: 60,
            },
        });
    });
    test('group', async () => {
        const users = await prisma.user.aggregateRaw({
            pipeline: [{ $group: { _id: '$age', total: { $sum: 1 } } }, { $sort: { _id: -1 } }],
        });
        expect(users).toMatchInlineSnapshot(`
        [
          {
            "_id": 60,
            "total": 2,
          },
          {
            "_id": 45,
            "total": 1,
          },
          {
            "_id": 20,
            "total": 1,
          },
        ]
      `);
    });
    test('match', async () => {
        const users = await prisma.user.aggregateRaw({
            pipeline: [{ $match: { age: 60 } }, { $project: { email: true, _id: false } }],
        });
        expect(users).toMatchInlineSnapshot(`
        [
          {
            "email": "Kyla_Crist96556@cancollaboration.biz",
          },
          {
            "email": "Arielle.Oberbrunner94321@fulljuggernaut.org",
          },
        ]
      `);
    });
}, {
    optOut: {
        from: [providers_1.Providers.SQLSERVER, providers_1.Providers.MYSQL, providers_1.Providers.POSTGRESQL, providers_1.Providers.COCKROACHDB, providers_1.Providers.SQLITE],
        reason: 'This is a MongoDB specific feature',
    },
});
